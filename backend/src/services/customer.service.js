/**
 * Customer Service.
 * Implements customer management and fast indexed search (< 2s for 1000+ records).
 * Strictly protected for authorized roles in compliance with the Data Privacy Act of 2012.
 */
const db = require('../config/db');
const ApiError = require('../utils/apiError');

/**
 * Search customers by name or contact number (case-insensitive partial match).
 * Uses B-Tree indexes on LOWER(full_name) and contact_number.
 * @param {string|undefined} q - Search keyword
 */
const searchCustomers = async (q) => {
  if (q && q.trim().length > 0) {
    const pattern = `%${q.trim()}%`;
    const result = await db.query(
      `SELECT id, user_id, full_name, contact_number, address, created_at
       FROM customers
       WHERE LOWER(full_name) LIKE LOWER($1) OR contact_number LIKE $1
       ORDER BY id ASC`,
      [pattern]
    );
    return result.rows;
  }

  const result = await db.query(
    `SELECT id, user_id, full_name, contact_number, address, created_at
     FROM customers
     ORDER BY id ASC`
  );
  return result.rows;
};

/**
 * Get customer by ID.
 * @param {number} id 
 */
const getCustomerById = async (id) => {
  const result = await db.query(
    `SELECT id, user_id, full_name, contact_number, address, created_at
     FROM customers
     WHERE id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    throw ApiError.notFound(`Customer with ID ${id} not found`);
  }

  return result.rows[0];
};

/**
 * Create a new walk-in or phone customer record (no user login account).
 * @param {Object} data
 * @param {string} data.full_name
 * @param {string} data.contact_number
 * @param {string} data.address
 */
const createCustomer = async ({ full_name, contact_number, address }) => {
  // Enforce unique contact number
  const existing = await db.query(
    'SELECT id FROM customers WHERE contact_number = $1',
    [contact_number]
  );
  if (existing.rows.length > 0) {
    throw ApiError.conflict('Contact number is already registered');
  }

  const result = await db.query(
    `INSERT INTO customers (user_id, full_name, contact_number, address)
     VALUES (NULL, $1, $2, $3)
     RETURNING id, user_id, full_name, contact_number, address, created_at`,
    [full_name, contact_number, address]
  );

  return result.rows[0];
};

/**
 * Update an existing customer's contact details.
 * @param {number} id 
 * @param {Object} data 
 */
const updateCustomer = async (id, data) => {
  const existingRes = await db.query('SELECT * FROM customers WHERE id = $1', [id]);
  if (existingRes.rows.length === 0) {
    throw ApiError.notFound(`Customer with ID ${id} not found`);
  }
  const current = existingRes.rows[0];

  const full_name = data.full_name !== undefined ? data.full_name : current.full_name;
  const contact_number = data.contact_number !== undefined ? data.contact_number : current.contact_number;
  const address = data.address !== undefined ? data.address : current.address;

  // Check unique constraint if contact_number is changed
  if (contact_number !== current.contact_number) {
    const duplicate = await db.query(
      'SELECT id FROM customers WHERE contact_number = $1 AND id != $2',
      [contact_number, id]
    );
    if (duplicate.rows.length > 0) {
      throw ApiError.conflict('Contact number is already registered');
    }
  }

  const result = await db.query(
    `UPDATE customers
     SET full_name = $1, contact_number = $2, address = $3
     WHERE id = $4
     RETURNING id, user_id, full_name, contact_number, address, created_at`,
    [full_name, contact_number, address, id]
  );

  return result.rows[0];
};

module.exports = {
  searchCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
};
