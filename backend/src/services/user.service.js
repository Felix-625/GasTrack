/**
 * User Management Service (Owner only).
 * Handles staff and rider account creation and user list querying.
 */
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const ApiError = require('../utils/apiError');

const SALT_ROUNDS = 10;

/**
 * Fetch all user accounts (excluding sensitive password hashes).
 */
const getAllUsers = async () => {
  const result = await db.query(
    `SELECT id, username, role, full_name, is_active, created_at 
     FROM users 
     ORDER BY id ASC`
  );
  return result.rows;
};

/**
 * Create a new staff or rider account (Owner only).
 * @param {Object} data
 * @param {string} data.full_name
 * @param {string} data.username
 * @param {string} data.password
 * @param {'staff' | 'rider'} data.role
 */
const createUser = async ({ full_name, username, password, role }) => {
  // Validate allowed roles for this endpoint
  if (!['staff', 'rider'].includes(role)) {
    throw ApiError.badRequest("Role must be either 'staff' or 'rider'");
  }

  // Check if username is already taken
  const existing = await db.query(
    'SELECT id FROM users WHERE LOWER(username) = LOWER($1)',
    [username]
  );
  if (existing.rows.length > 0) {
    throw ApiError.conflict('Username is already taken');
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Insert user
  const result = await db.query(
    `INSERT INTO users (username, password_hash, role, full_name, is_active)
     VALUES ($1, $2, $3, $4, true)
     RETURNING id, username, role, full_name, is_active, created_at`,
    [username, passwordHash, role, full_name]
  );

  return result.rows[0];
};

/**
 * Fetch active riders for order assignment (Staff & Owner).
 */
const getRiders = async () => {
  const result = await db.query(
    `SELECT id, username, full_name, is_active 
     FROM users 
     WHERE role = 'rider' AND is_active = true 
     ORDER BY full_name ASC`
  );
  return result.rows;
};

/**
 * Toggle user active/inactive status (Owner only).
 * @param {number} id
 * @param {boolean} isActive
 * @param {number} requesterId
 */
const updateUserStatus = async (id, isActive, requesterId) => {
  if (parseInt(id, 10) === requesterId) {
    throw ApiError.badRequest('You cannot deactivate your own owner account');
  }

  const result = await db.query(
    `UPDATE users 
     SET is_active = $1 
     WHERE id = $2 
     RETURNING id, username, role, full_name, is_active, created_at`,
    [Boolean(isActive), id]
  );

  if (result.rows.length === 0) {
    throw ApiError.notFound(`User with ID ${id} not found`);
  }

  return result.rows[0];
};

module.exports = {
  getAllUsers,
  createUser,
  getRiders,
  updateUserStatus,
};
