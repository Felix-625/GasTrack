/**
 * Orders Service.
 * Implements complete order lifecycle, state machine transitions, and stock deductions.
 * 
 * State transitions allowed:
 *   pending -> confirmed or cancelled
 *   confirmed -> out_for_delivery or cancelled
 *   out_for_delivery -> delivered
 *   delivered and cancelled are FINAL.
 */
const db = require('../config/db');
const ApiError = require('../utils/apiError');
const { clearCart } = require('./cart.service');

/**
 * Place a new order (online by customer or phone by staff).
 * Validates stock availability without deducting it yet (stock is deducted upon delivery).
 * @param {Object} user - Logged-in user { id, role }
 * @param {Object} data - Order payload
 */
const createOrder = async (user, data) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    let customerId;
    let source;
    let deliveryAddress = data.delivery_address;
    let isFromCart = false;
    let orderItemsInput = data.items;

    // 1. Determine customer and order source
    if (user.role === 'customer') {
      source = 'online';
      // Find customer profile linked to this customer user
      const custRes = await client.query(
        'SELECT id, address FROM customers WHERE user_id = $1',
        [user.id]
      );
      if (custRes.rows.length === 0) {
        throw ApiError.badRequest('No customer profile found for your account');
      }
      customerId = custRes.rows[0].id;
      deliveryAddress = deliveryAddress || custRes.rows[0].address;

      // If items not explicitly provided, checkout from customer's cart
      if (!orderItemsInput || orderItemsInput.length === 0) {
        const cartRes = await client.query(
          `SELECT product_id, quantity, swap 
           FROM cart_items 
           WHERE user_id = $1`,
          [user.id]
        );
        if (cartRes.rows.length === 0) {
          throw ApiError.badRequest(
            'Your shopping cart is empty. Please add items or provide items in the order request.'
          );
        }
        orderItemsInput = cartRes.rows;
        isFromCart = true;
      }
    } else if (user.role === 'staff' || user.role === 'owner') {
      // Staff / Owner encoding a phone order
      source = 'phone';
      if (!data.customer_id) {
        throw ApiError.badRequest('customer_id is required when staff creates a phone order');
      }
      const custRes = await client.query(
        'SELECT id, address FROM customers WHERE id = $1',
        [data.customer_id]
      );
      if (custRes.rows.length === 0) {
        throw ApiError.notFound(`Customer with ID ${data.customer_id} not found`);
      }
      customerId = custRes.rows[0].id;
      deliveryAddress = deliveryAddress || custRes.rows[0].address;

      if (!orderItemsInput || orderItemsInput.length === 0) {
        throw ApiError.badRequest('Order items must be specified for phone orders');
      }
    } else {
      throw ApiError.forbidden('Only customers, staff, or owners can place orders');
    }

    if (!deliveryAddress || deliveryAddress.trim().length === 0) {
      throw ApiError.badRequest('Delivery address is required');
    }

    const deliveryFee = parseFloat(data.delivery_fee || 0);

    // 2. Validate products and stock availability (Business Rule #3)
    let calculatedSubtotal = 0;
    const validatedItems = [];

    for (const item of orderItemsInput) {
      const prodRes = await client.query(
        `SELECT p.id, p.brand, p.size, p.price, COALESCE(p.deposit_price, 0) AS deposit_price, p.is_listed, COALESCE(i.full_qty, 0) AS full_qty
         FROM products p
         LEFT JOIN inventory i ON p.id = i.product_id
         WHERE p.id = $1`,
        [item.product_id]
      );

      if (prodRes.rows.length === 0) {
        throw ApiError.notFound(`Product with ID ${item.product_id} not found`);
      }

      const product = prodRes.rows[0];

      if (!product.is_listed) {
        throw ApiError.badRequest(`Product "${product.brand} ${product.size}" is currently unlisted and cannot be ordered`);
      }

      if (product.full_qty < item.quantity) {
        throw ApiError.badRequest(
          `Product "${product.brand} ${product.size}" is out of stock. Available: ${product.full_qty}, Requested: ${item.quantity}`
        );
      }

      const isSwap = Boolean(item.swap);
      const unitPrice = parseFloat(product.price);
      // Non-swap orders charge the cylinder deposit fee based on brand
      const depositPrice = isSwap ? 0 : parseFloat(product.deposit_price || 0);
      const effectivePrice = unitPrice + depositPrice;
      calculatedSubtotal += effectivePrice * item.quantity;

      validatedItems.push({
        product_id: product.id,
        brand: product.brand,
        size: product.size,
        quantity: item.quantity,
        unit_price: unitPrice,
        deposit_price: depositPrice,
        swap: isSwap,
      });
    }

    const orderTotal = parseFloat((calculatedSubtotal + deliveryFee).toFixed(2));

    // 3. Insert into orders table (initial status: pending)
    const orderRes = await client.query(
      `INSERT INTO orders (customer_id, source, status, delivery_address, delivery_fee, total, created_by)
       VALUES ($1, $2, 'pending', $3, $4, $5, $6)
       RETURNING *`,
      [customerId, source, deliveryAddress, deliveryFee, orderTotal, user.id]
    );
    const order = orderRes.rows[0];

    // 4. Insert each order item
    const createdItems = [];
    for (const item of validatedItems) {
      const itemRes = await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price, deposit_price, swap)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, order_id, product_id, quantity, unit_price, deposit_price, swap`,
        [order.id, item.product_id, item.quantity, item.unit_price, item.deposit_price, item.swap]
      );
      createdItems.push({
        ...itemRes.rows[0],
        brand: item.brand,
        size: item.size,
      });
    }

    // 5. If ordered from cart, clear customer's cart
    if (isFromCart) {
      await clearCart(user.id, client);
    }

    await client.query('COMMIT');

    return {
      order,
      items: createdItems,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Helper to fetch complete order details with line items and customer info.
 * @param {string} whereClause 
 * @param {Array} params 
 */
const queryOrdersWithDetails = async (whereClause, params) => {
  const query = `
    SELECT 
      o.id,
      o.customer_id,
      c.full_name AS customer_name,
      c.contact_number AS customer_contact,
      o.source,
      o.status,
      o.delivery_address,
      o.delivery_fee,
      o.total,
      o.rider_id,
      u.full_name AS rider_name,
      u.username AS rider_username,
      o.created_by,
      o.created_at,
      o.updated_at,
      o.delivered_at,
      COALESCE(
        json_agg(
          json_build_object(
            'id', oi.id,
            'product_id', oi.product_id,
            'brand', p.brand,
            'size', p.size,
            'quantity', oi.quantity,
            'unit_price', oi.unit_price,
            'deposit_price', COALESCE(oi.deposit_price, 0),
            'swap', oi.swap
          )
        ) FILTER (WHERE oi.id IS NOT NULL),
        '[]'
      ) AS items
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    LEFT JOIN users u ON o.rider_id = u.id
    LEFT JOIN order_items oi ON o.id = oi.order_id
    LEFT JOIN products p ON oi.product_id = p.id
    ${whereClause ? `WHERE ${whereClause}` : ''}
    GROUP BY o.id, c.full_name, c.contact_number, u.full_name, u.username
    ORDER BY o.created_at DESC
  `;

  const result = await db.query(query, params);
  return result.rows;
};

/**
 * Get all orders with optional filters (Staff & Owner only).
 * @param {Object} filters
 * @param {string|undefined} filters.status
 * @param {string|undefined} filters.source
 * @param {string|undefined} filters.date
 */
const getAllOrders = async ({ status, source, date }) => {
  const conditions = [];
  const params = [];

  if (status) {
    params.push(status);
    conditions.push(`o.status = $${params.length}`);
  }

  if (source) {
    params.push(source);
    conditions.push(`o.source = $${params.length}`);
  }

  if (date) {
    params.push(date);
    conditions.push(`DATE(o.created_at) = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? conditions.join(' AND ') : '';
  return queryOrdersWithDetails(whereClause, params);
};

/**
 * Get orders placed by the logged-in customer.
 * @param {number} userId 
 */
const getCustomerOrders = async (userId) => {
  return queryOrdersWithDetails('c.user_id = $1', [userId]);
};

/**
 * Get orders assigned to the logged-in rider.
 * @param {number} riderId 
 */
const getRiderOrders = async (riderId) => {
  return queryOrdersWithDetails('o.rider_id = $1', [riderId]);
};

/**
 * Confirm an order and optionally set/update delivery fee (Staff & Owner only).
 * Status transition: pending -> confirmed.
 * @param {number} orderId 
 * @param {number|undefined} deliveryFee 
 */
const confirmOrder = async (orderId, deliveryFee) => {
  const orderRes = await db.query('SELECT * FROM orders WHERE id = $1', [orderId]);
  if (orderRes.rows.length === 0) {
    throw ApiError.notFound(`Order with ID ${orderId} not found`);
  }
  const order = orderRes.rows[0];

  if (order.status !== 'pending') {
    throw ApiError.badRequest(`Only pending orders can be confirmed. Current status: ${order.status}`);
  }

  let newDeliveryFee = parseFloat(order.delivery_fee);
  let newTotal = parseFloat(order.total);

  if (deliveryFee !== undefined) {
    const feeDiff = parseFloat(deliveryFee) - newDeliveryFee;
    newDeliveryFee = parseFloat(deliveryFee);
    newTotal = parseFloat((newTotal + feeDiff).toFixed(2));
  }

  const result = await db.query(
    `UPDATE orders 
     SET status = 'confirmed', delivery_fee = $1, total = $2, updated_at = CURRENT_TIMESTAMP
     WHERE id = $3
     RETURNING *`,
    [newDeliveryFee, newTotal, orderId]
  );

  return result.rows[0];
};

/**
 * Assign a rider to an order (Staff & Owner only).
 * Validates that rider_id belongs to an active user with role 'rider'.
 * @param {number} orderId 
 * @param {number} riderId 
 */
const assignRider = async (orderId, riderId) => {
  // 1. Verify rider user exists and has role 'rider'
  const riderRes = await db.query(
    "SELECT id, username, full_name, role, is_active FROM users WHERE id = $1 AND role = 'rider'",
    [riderId]
  );
  if (riderRes.rows.length === 0) {
    throw ApiError.badRequest('Assigned user must be an active user with the rider role');
  }
  const rider = riderRes.rows[0];
  if (!rider.is_active) {
    throw ApiError.badRequest('Assigned rider account is inactive');
  }

  // 2. Verify order exists and is not finalized
  const orderRes = await db.query('SELECT * FROM orders WHERE id = $1', [orderId]);
  if (orderRes.rows.length === 0) {
    throw ApiError.notFound(`Order with ID ${orderId} not found`);
  }
  const order = orderRes.rows[0];

  if (['delivered', 'cancelled'].includes(order.status)) {
    throw ApiError.badRequest(`Cannot assign rider to a ${order.status} order`);
  }

  const result = await db.query(
    `UPDATE orders 
     SET rider_id = $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [riderId, orderId]
  );

  return {
    order: result.rows[0],
    assigned_rider: {
      id: rider.id,
      full_name: rider.full_name,
      username: rider.username,
    },
  };
};

/**
 * Update order status enforcing state machine rules and stock deduction on 'delivered'.
 * 
 * Rules:
 *   - Rider can only transition own orders to 'out_for_delivery' or 'delivered'
 *   - Staff/Owner can transition orders to 'cancelled'
 *   - Delivered and cancelled are final
 *   - out_for_delivery requires an assigned rider
 *   - delivered: in 1 transaction, deduct full_qty, add empty_qty if swap=true, set delivered_at
 * @param {number} orderId 
 * @param {'out_for_delivery' | 'delivered' | 'cancelled'} newStatus 
 * @param {Object} user - Logged-in user { id, role }
 */
const updateOrderStatus = async (orderId, newStatus, user) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // Fetch order for update
    const orderRes = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [orderId]);
    if (orderRes.rows.length === 0) {
      throw ApiError.notFound(`Order with ID ${orderId} not found`);
    }
    const order = orderRes.rows[0];

    // 1. Role permission checks
    if (user.role === 'rider') {
      if (!['out_for_delivery', 'delivered'].includes(newStatus)) {
        throw ApiError.forbidden("Riders can only update status to 'out_for_delivery' or 'delivered'");
      }
      if (order.rider_id !== user.id) {
        throw ApiError.forbidden('You can only update orders assigned to you');
      }
    } else if (user.role === 'staff' || user.role === 'owner') {
      if (newStatus !== 'cancelled') {
        throw ApiError.badRequest("Staff and owner can only set status to 'cancelled' via this endpoint (use confirm and assign for workflow steps)");
      }
    } else {
      throw ApiError.forbidden('Unauthorized role for updating order status');
    }

    // 2. Enforce finality of delivered and cancelled orders
    if (['delivered', 'cancelled'].includes(order.status)) {
      throw ApiError.badRequest(`Order is already ${order.status} and cannot be modified`);
    }

    // 3. State machine transition validations
    if (newStatus === 'out_for_delivery') {
      if (order.status !== 'confirmed') {
        throw ApiError.badRequest(`Order must be in confirmed status before going out for delivery. Current status: ${order.status}`);
      }
      if (!order.rider_id) {
        throw ApiError.badRequest('Cannot set status to out_for_delivery without an assigned rider');
      }
    } else if (newStatus === 'delivered') {
      if (order.status !== 'out_for_delivery') {
        throw ApiError.badRequest(`Order must be out_for_delivery before marking it delivered. Current status: ${order.status}`);
      }
    } else if (newStatus === 'cancelled') {
      if (!['pending', 'confirmed'].includes(order.status)) {
        throw ApiError.badRequest(`Only pending or confirmed orders can be cancelled. Current status: ${order.status}`);
      }
    }

    // 4. Handle 'delivered' stock update (Business Rule #4)
    let deliveredAt = null;
    if (newStatus === 'delivered') {
      deliveredAt = new Date();

      // Fetch all items for this order
      const itemsRes = await client.query(
        'SELECT product_id, quantity, swap FROM order_items WHERE order_id = $1',
        [orderId]
      );

      for (const item of itemsRes.rows) {
        // Lock inventory row
        const invRes = await client.query(
          'SELECT full_qty, empty_qty FROM inventory WHERE product_id = $1 FOR UPDATE',
          [item.product_id]
        );

        if (invRes.rows.length === 0) {
          throw ApiError.notFound(`Inventory for product ID ${item.product_id} not found`);
        }

        const inv = invRes.rows[0];

        // Stock never goes below zero
        if (inv.full_qty < item.quantity) {
          throw ApiError.badRequest(
            `Cannot deliver order: stock for product ID ${item.product_id} is insufficient. Available: ${inv.full_qty}, Required: ${item.quantity}`
          );
        }

        if (item.swap) {
          // Swap: lower full_qty, raise empty_qty
          await client.query(
            `UPDATE inventory 
             SET full_qty = full_qty - $1, empty_qty = empty_qty + $1 
             WHERE product_id = $2`,
            [item.quantity, item.product_id]
          );
        } else {
          // New tank purchase (no swap): lower full_qty only
          await client.query(
            `UPDATE inventory 
             SET full_qty = full_qty - $1 
             WHERE product_id = $2`,
            [item.quantity, item.product_id]
          );
        }
      }
    }

    // 5. Update order record
    const updatedOrderRes = await client.query(
      `UPDATE orders 
       SET status = $1, delivered_at = COALESCE($2, delivered_at), updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [newStatus, deliveredAt, orderId]
    );

    await client.query('COMMIT');

    return updatedOrderRes.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getCustomerOrders,
  getRiderOrders,
  confirmOrder,
  assignRider,
  updateOrderStatus,
};
