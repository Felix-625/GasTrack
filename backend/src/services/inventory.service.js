/**
 * Inventory & Supplier Deliveries Service.
 * Implements row-level locking (SELECT ... FOR UPDATE) and transaction integrity.
 */
const db = require('../config/db');
const ApiError = require('../utils/apiError');

/**
 * Fetch inventory list with low-stock flags (Staff and Owner only).
 */
const getInventory = async () => {
  const result = await db.query(
    `SELECT 
      p.id AS product_id,
      p.brand,
      p.size,
      p.price,
      COALESCE(p.deposit_price, 0) AS deposit_price,
      p.photo_url,
      p.is_listed,
      p.min_stock,
      COALESCE(i.full_qty, 0) AS full_qty,
      COALESCE(i.empty_qty, 0) AS empty_qty,
      (COALESCE(i.full_qty, 0) < p.min_stock) AS low_stock
     FROM products p
     JOIN inventory i ON p.id = i.product_id
     ORDER BY p.id ASC`
  );
  return result.rows;
};

/**
 * Record a supplier delivery and increment full_qty in an atomic transaction.
 * Uses SELECT ... FOR UPDATE on the inventory row to prevent concurrent race conditions.
 * @param {Object} data
 * @param {number} data.product_id
 * @param {number} data.quantity
 * @param {string|null} data.delivery_date
 * @param {number} data.recorded_by - User ID of staff or owner
 */
const recordDelivery = async ({ product_id, quantity, delivery_date, recorded_by }) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // 1. Lock inventory row for update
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

    // 2. Insert into supplier_deliveries
    const deliveryRes = await client.query(
      `INSERT INTO supplier_deliveries (product_id, quantity, delivery_date, recorded_by)
       VALUES ($1, $2, COALESCE($3, CURRENT_DATE), $4)
       RETURNING id, product_id, quantity, delivery_date, recorded_by, created_at`,
      [product_id, quantity, delivery_date || null, recorded_by]
    );
    const delivery = deliveryRes.rows[0];

    // 3. Increment full cylinder stock
    const updatedInvRes = await client.query(
      `UPDATE inventory 
       SET full_qty = full_qty + $1 
       WHERE product_id = $2 
       RETURNING full_qty, empty_qty`,
      [quantity, product_id]
    );
    const updatedInventory = updatedInvRes.rows[0];

    await client.query('COMMIT');

    return {
      delivery,
      inventory: updatedInventory,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  getInventory,
  recordDelivery,
};
