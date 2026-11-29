/**
 * Shopping Cart Service (Customer only).
 * Handles persistent shopping cart storage in PostgreSQL.
 */
const db = require('../config/db');
const ApiError = require('../utils/apiError');

/**
 * Fetch all cart items for the logged-in customer.
 * @param {number} userId 
 */
const getCart = async (userId) => {
  const result = await db.query(
    `SELECT 
      c.id, 
      c.user_id, 
      c.product_id, 
      p.brand, 
      p.size, 
      p.price, 
      COALESCE(p.deposit_price, 0) AS deposit_price,
      p.photo_url, 
      p.is_listed,
      c.quantity, 
      c.swap,
      (COALESCE(i.full_qty, 0) >= c.quantity) AS in_stock,
      (c.quantity * (p.price + CASE WHEN c.swap THEN 0 ELSE COALESCE(p.deposit_price, 0) END)) AS subtotal
     FROM cart_items c
     JOIN products p ON c.product_id = p.id
     LEFT JOIN inventory i ON p.id = i.product_id
     WHERE c.user_id = $1
     ORDER BY c.id ASC`,
    [userId]
  );

  const totalAmount = result.rows.reduce(
    (sum, item) => sum + parseFloat(item.subtotal || 0),
    0
  );

  const totalDeposit = result.rows.reduce(
    (sum, item) =>
      sum + (item.swap ? 0 : item.quantity * parseFloat(item.deposit_price || 0)),
    0
  );

  const totalRefill = result.rows.reduce(
    (sum, item) => sum + item.quantity * parseFloat(item.price || 0),
    0
  );

  const totalQuantity = result.rows.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return {
    items: result.rows,
    item_count: totalQuantity,
    total_amount: parseFloat(totalAmount.toFixed(2)),
    total_deposit: parseFloat(totalDeposit.toFixed(2)),
    total_refill: parseFloat(totalRefill.toFixed(2)),
  };
};

/**
 * Add product to user's cart (or increment quantity if already exists).
 * @param {number} userId 
 * @param {Object} data 
 * @param {number} data.product_id 
 * @param {number} data.quantity 
 * @param {boolean} data.swap 
 */
const addToCart = async (userId, { product_id, quantity, swap = false }) => {
  // Verify product exists and is listed
  const prodRes = await db.query(
    'SELECT id, brand, size, price, is_listed FROM products WHERE id = $1',
    [product_id]
  );

  if (prodRes.rows.length === 0 || !prodRes.rows[0].is_listed) {
    throw ApiError.notFound('Product not found or is currently not available for purchase');
  }

  // Upsert: increment quantity if already in user's cart
  const result = await db.query(
    `INSERT INTO cart_items (user_id, product_id, quantity, swap)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, product_id)
     DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity, swap = EXCLUDED.swap
     RETURNING id, user_id, product_id, quantity, swap`,
    [userId, product_id, quantity, swap]
  );

  return result.rows[0];
};

/**
 * Update quantity or swap preference of an existing cart item.
 * @param {number} userId 
 * @param {number} itemId 
 * @param {Object} data 
 * @param {number|undefined} data.quantity 
 * @param {boolean|undefined} data.swap 
 */
const updateCartItem = async (userId, itemId, { quantity, swap }) => {
  const checkRes = await db.query(
    'SELECT * FROM cart_items WHERE id = $1 AND user_id = $2',
    [itemId, userId]
  );

  if (checkRes.rows.length === 0) {
    throw ApiError.notFound('Cart item not found in your cart');
  }

  const current = checkRes.rows[0];
  const newQty = quantity !== undefined ? quantity : current.quantity;
  const newSwap = swap !== undefined ? swap : current.swap;

  const result = await db.query(
    `UPDATE cart_items
     SET quantity = $1, swap = $2
     WHERE id = $3 AND user_id = $4
     RETURNING id, user_id, product_id, quantity, swap`,
    [newQty, newSwap, itemId, userId]
  );

  return result.rows[0];
};

/**
 * Remove an item from the customer's cart.
 * @param {number} userId 
 * @param {number} itemId 
 */
const removeFromCart = async (userId, itemId) => {
  const result = await db.query(
    'DELETE FROM cart_items WHERE id = $1 AND user_id = $2 RETURNING id',
    [itemId, userId]
  );

  if (result.rows.length === 0) {
    throw ApiError.notFound('Cart item not found in your cart');
  }

  return { message: 'Item removed from cart' };
};

/**
 * Clear all cart items for a user (called after order checkout).
 * @param {number} userId 
 * @param {import('pg').PoolClient|null} client - Optional active transaction client
 */
const clearCart = async (userId, client = null) => {
  const runner = client || db;
  await runner.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};
