/**
 * Swap Sales Service.
 * Implements over-the-counter cylinder swap sales logic.
 * Enforces atomic stock deduction (lowers full_qty, increases empty_qty)
 * and row-level locking (SELECT ... FOR UPDATE).
 */
const db = require('../config/db');
const ApiError = require('../utils/apiError');

/**
 * Record a cylinder swap sale in an atomic database transaction.
 * @param {Object} data
 * @param {number} data.product_id
 * @param {number|null} data.customer_id
 * @param {number} data.quantity
 * @param {number} data.recorded_by - User ID of staff or owner
 */
const recordSwapSale = async ({ product_id, customer_id = null, quantity, recorded_by }) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // 1. Fetch product and unit price
    const prodRes = await client.query(
      'SELECT id, brand, size, price FROM products WHERE id = $1',
      [product_id]
    );
    if (prodRes.rows.length === 0) {
      throw ApiError.notFound(`Product with ID ${product_id} not found`);
    }
    const product = prodRes.rows[0];
    const unit_price = parseFloat(product.price);
    const total = parseFloat((unit_price * quantity).toFixed(2));

    // 2. Lock inventory row for update
    const invRes = await client.query(
      `SELECT full_qty, empty_qty 
       FROM inventory 
       WHERE product_id = $1 
       FOR UPDATE`,
      [product_id]
    );
    if (invRes.rows.length === 0) {
      throw ApiError.notFound(`Inventory record for product ID ${product_id} not found`);
    }
    const inv = invRes.rows[0];

    // 3. Business rule: Stock never goes below zero. Reject if quantity > full_qty
    if (inv.full_qty < quantity) {
      throw ApiError.badRequest(
        `Insufficient stock for cylinder swap. Requested: ${quantity}, Available in stock: ${inv.full_qty}`
      );
    }

    // 4. Validate customer_id if provided
    let customerName = 'Walk-in Customer';
    if (customer_id) {
      const custRes = await client.query(
        'SELECT id, full_name FROM customers WHERE id = $1',
        [customer_id]
      );
      if (custRes.rows.length === 0) {
        throw ApiError.notFound(`Customer with ID ${customer_id} not found`);
      }
      customerName = custRes.rows[0].full_name;
    }

    // 5. Update inventory: decrease full_qty, increase empty_qty
    const updatedInvRes = await client.query(
      `UPDATE inventory
       SET full_qty = full_qty - $1, empty_qty = empty_qty + $1
       WHERE product_id = $2
       RETURNING full_qty, empty_qty`,
      [quantity, product_id]
    );
    const updatedInventory = updatedInvRes.rows[0];

    // 6. Record swap sale
    const saleRes = await client.query(
      `INSERT INTO swap_sales (product_id, customer_id, quantity, unit_price, total, recorded_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, product_id, customer_id, quantity, unit_price, total, recorded_by, created_at`,
      [product_id, customer_id || null, quantity, unit_price, total, recorded_by]
    );
    const sale = saleRes.rows[0];

    await client.query('COMMIT');

    return {
      sale: {
        ...sale,
        product: {
          brand: product.brand,
          size: product.size,
        },
        customer_name: customerName,
      },
      inventory: updatedInventory,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Retrieve swap sales, optionally filtered by a specific calendar date (YYYY-MM-DD).
 * @param {string|undefined} date 
 */
const getSwapSales = async (date) => {
  let queryText = `
    SELECT 
      s.id,
      s.product_id,
      p.brand AS product_brand,
      p.size AS product_size,
      s.customer_id,
      COALESCE(c.full_name, 'Walk-in Customer') AS customer_name,
      s.quantity,
      s.unit_price,
      s.total,
      s.recorded_by,
      u.username AS recorded_by_username,
      s.created_at
    FROM swap_sales s
    JOIN products p ON s.product_id = p.id
    LEFT JOIN customers c ON s.customer_id = c.id
    JOIN users u ON s.recorded_by = u.id
  `;

  const params = [];
  if (date) {
    queryText += ` WHERE DATE(s.created_at) = $1`;
    params.push(date);
  }

  queryText += ` ORDER BY s.created_at DESC`;

  const result = await db.query(queryText, params);

  const totalRevenue = result.rows.reduce(
    (acc, row) => acc + parseFloat(row.total || 0),
    0
  );

  return {
    sales: result.rows,
    count: result.rows.length,
    total_revenue: parseFloat(totalRevenue.toFixed(2)),
    filtered_date: date || null,
  };
};

module.exports = {
  recordSwapSale,
  getSwapSales,
};
