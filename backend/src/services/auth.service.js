/**
 * Authentication Service.
 * Implements business logic and plain parameterized SQL for customer registration,
 * credential verification, and JWT generation.
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const env = require('../config/env');
const ApiError = require('../utils/apiError');

const SALT_ROUNDS = 10;

/**
 * Register a new customer along with their customer profile in one atomic transaction.
 * @param {Object} data 
 * @param {string} data.full_name
 * @param {string} data.contact_number
 * @param {string} data.address
 * @param {string} data.username
 * @param {string} data.password
 */
const registerCustomer = async ({ full_name, contact_number, address, username, password }) => {
  // 1. Check for existing username (case-insensitive)
  const existingUser = await db.query(
    'SELECT id FROM users WHERE LOWER(username) = LOWER($1)',
    [username]
  );
  if (existingUser.rows.length > 0) {
    throw ApiError.conflict('Username is already taken');
  }

  // 2. Check for existing contact number
  const existingContact = await db.query(
    'SELECT id FROM customers WHERE contact_number = $1',
    [contact_number]
  );
  if (existingContact.rows.length > 0) {
    throw ApiError.conflict('Contact number is already registered');
  }

  // 3. Hash password using bcryptjs (10 rounds)
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // 4. Execute atomic transaction using a dedicated database client
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // Insert user record with role 'customer'
    const userRes = await client.query(
      `INSERT INTO users (username, password_hash, role, full_name, is_active)
       VALUES ($1, $2, 'customer', $3, true)
       RETURNING id, username, role, full_name, is_active, created_at`,
      [username, passwordHash, full_name]
    );
    const user = userRes.rows[0];

    // Insert customer profile linked to the user
    const customerRes = await client.query(
      `INSERT INTO customers (user_id, full_name, contact_number, address)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, contact_number, address, created_at`,
      [user.id, full_name, contact_number, address]
    );
    const customer = customerRes.rows[0];

    await client.query('COMMIT');

    // 5. Generate JWT token (expires in 15 minutes)
    const token = jwt.sign(
      { id: user.id, role: user.role },
      env.jwt.secret,
      { expiresIn: env.jwt.expiresIn }
    );

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        full_name: user.full_name,
        created_at: user.created_at,
      },
      customer: {
        id: customer.id,
        contact_number: customer.contact_number,
        address: customer.address,
      },
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Authenticate user with username and password, returning a 15-minute JWT.
 * @param {Object} credentials
 * @param {string} credentials.username
 * @param {string} credentials.password
 */
const login = async ({ username, password }) => {
  // Query user by username (plain parameterized SQL)
  const result = await db.query(
    `SELECT id, username, password_hash, role, full_name, is_active 
     FROM users 
     WHERE LOWER(username) = LOWER($1)`,
    [username]
  );

  if (result.rows.length === 0) {
    throw ApiError.unauthorized('Invalid username or password');
  }

  const user = result.rows[0];

  if (!user.is_active) {
    throw ApiError.unauthorized('User account has been deactivated. Please contact support.');
  }

  // Compare submitted plain password with hashed password in database
  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid username or password');
  }

  // Generate 15-minute JWT
  const token = jwt.sign(
    { id: user.id, role: user.role },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );

  // If customer, fetch linked profile
  let customerProfile = null;
  if (user.role === 'customer') {
    const custRes = await db.query(
      'SELECT id, contact_number, address FROM customers WHERE user_id = $1',
      [user.id]
    );
    if (custRes.rows.length > 0) {
      customerProfile = custRes.rows[0];
    }
  }

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      full_name: user.full_name,
    },
    customer: customerProfile,
  };
};

/**
 * Retrieve user profile, including customer details if customer.
 */
const getMeProfile = async (userId) => {
  const result = await db.query(
    'SELECT id, username, role, full_name, is_active, created_at FROM users WHERE id = $1',
    [userId]
  );
  if (result.rows.length === 0) {
    throw ApiError.notFound('User not found');
  }
  const user = result.rows[0];
  let customer = null;
  if (user.role === 'customer') {
    const custRes = await db.query(
      'SELECT id, contact_number, address FROM customers WHERE user_id = $1',
      [user.id]
    );
    if (custRes.rows.length > 0) {
      customer = custRes.rows[0];
    }
  }
  return { user, customer };
};

/**
 * Update authenticated user's profile and optional password change.
 */
const updateProfile = async (userId, data) => {
  const { full_name, contact_number, address, current_password, new_password } = data;

  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    const userRes = await client.query(
      'SELECT id, username, role, full_name, password_hash FROM users WHERE id = $1',
      [userId]
    );
    if (userRes.rows.length === 0) {
      throw ApiError.notFound('User not found');
    }
    const user = userRes.rows[0];

    // Optional password update
    if (new_password) {
      if (!current_password) {
        throw ApiError.badRequest('Current password is required to set a new password');
      }
      const isMatch = await bcrypt.compare(current_password, user.password_hash);
      if (!isMatch) {
        throw ApiError.badRequest('Current password is incorrect');
      }
      if (new_password.length < 6) {
        throw ApiError.badRequest('New password must be at least 6 characters long');
      }
      const newHash = await bcrypt.hash(new_password, SALT_ROUNDS);
      await client.query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, userId]);
    }

    // Update full_name if provided
    if (full_name) {
      await client.query('UPDATE users SET full_name = $1 WHERE id = $2', [full_name.trim(), userId]);
      user.full_name = full_name.trim();
    }

    let customerProfile = null;
    if (user.role === 'customer') {
      const custRes = await client.query(
        'SELECT id, contact_number, address FROM customers WHERE user_id = $1',
        [userId]
      );
      if (custRes.rows.length > 0) {
        const currentCust = custRes.rows[0];
        const newContact = contact_number ? contact_number.trim() : currentCust.contact_number;
        const newAddress = address ? address.trim() : currentCust.address;

        if (contact_number && contact_number.trim() !== currentCust.contact_number) {
          const duplicate = await client.query(
            'SELECT id FROM customers WHERE contact_number = $1 AND id != $2',
            [newContact, currentCust.id]
          );
          if (duplicate.rows.length > 0) {
            throw ApiError.conflict('Contact number is already registered');
          }
        }

        const updateCustRes = await client.query(
          `UPDATE customers 
           SET full_name = COALESCE($1, full_name), contact_number = $2, address = $3 
           WHERE id = $4 
           RETURNING id, contact_number, address`,
          [full_name ? full_name.trim() : null, newContact, newAddress, currentCust.id]
        );
        customerProfile = updateCustRes.rows[0];
      }
    }

    await client.query('COMMIT');

    return {
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        full_name: user.full_name,
      },
      customer: customerProfile,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = {
  registerCustomer,
  login,
  getMeProfile,
  updateProfile,
};
