/**
 * Authentication and Role-based Authorization Middleware.
 */
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const db = require('../config/db');
const ApiError = require('../utils/apiError');

/**
 * Authenticate incoming requests via Bearer JWT.
 * Verifies JWT signature and checks whether the user is active in the database.
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Authentication token is missing or malformed');
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, env.jwt.secret);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw ApiError.unauthorized('Authentication token has expired. Please log in again.');
      }
      throw ApiError.unauthorized('Invalid authentication token');
    }

    // Verify user exists and is active in database (plain parameterized SQL)
    const result = await db.query(
      'SELECT id, username, role, full_name, is_active FROM users WHERE id = $1',
      [decoded.id]
    );

    if (result.rows.length === 0) {
      throw ApiError.unauthorized('User account no longer exists');
    }

    const user = result.rows[0];
    if (!user.is_active) {
      throw ApiError.unauthorized('User account has been deactivated');
    }

    // Attach user profile to request object
    req.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      full_name: user.full_name,
    };

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Optional Authentication Middleware.
 * If a valid token is provided, attaches req.user.
 * If no token is provided or invalid, continues without throwing an error.
 */
const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, env.jwt.secret);
    const result = await db.query(
      'SELECT id, username, role, full_name, is_active FROM users WHERE id = $1',
      [decoded.id]
    );

    if (result.rows.length > 0 && result.rows[0].is_active) {
      req.user = {
        id: result.rows[0].id,
        username: result.rows[0].username,
        role: result.rows[0].role,
        full_name: result.rows[0].full_name,
      };
    }
  } catch (_) {
    // Ignore invalid tokens for optional auth routes
  }
  next();
};

/**
 * Role-based authorization middleware factory.
 * Restricts route access to specified roles.
 * @param  {...string} allowedRoles - e.g. 'owner', 'staff', 'rider', 'customer'
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `Access forbidden: required role (${allowedRoles.join(', ')}) does not match user role (${req.user.role})`
        )
      );
    }

    next();
  };
};

module.exports = {
  authenticate,
  optionalAuth,
  authorize,
};
