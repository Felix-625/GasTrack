/**
 * Central Error Handler Middleware.
 * Catches all errors from async route handlers and standardizes the JSON response format:
 * {
 *   "error": {
 *     "code": "...",
 *     "message": "...",
 *     "details": [...]
 *   }
 * }
 */
const { ZodError } = require('zod');
const ApiError = require('../utils/apiError');
const env = require('../config/env');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let code = 'INTERNAL_SERVER_ERROR';
  let message = 'An unexpected error occurred. Please try again later.';
  let details = [];

  // 1. Handled operational API errors
  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
    details = err.details || [];
  }
  // 2. Zod validation errors (supports both Zod v3 'errors' and Zod v4 'issues')
  else if (err instanceof ZodError || err.name === 'ZodError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Request validation failed';
    const issues = err.issues || err.errors || [];
    details = issues.map((e) => ({
      field: Array.isArray(e.path) ? e.path.join('.') : String(e.path || ''),
      message: e.message,
    }));
  }
  // 3. PostgreSQL Database Errors (via pg error codes)
  else if (err.code && typeof err.code === 'string') {
    // 23505: unique_violation
    if (err.code === '23505') {
      statusCode = 409;
      code = 'CONFLICT';
      if (err.constraint && err.constraint.includes('username')) {
        message = 'Username is already taken';
      } else if (err.constraint && err.constraint.includes('contact_number')) {
        message = 'Contact number is already registered';
      } else if (err.constraint && (err.constraint.includes('brand') || err.constraint.includes('size'))) {
        message = 'A product with this brand and size already exists';
      } else {
        message = 'A record with duplicate unique values already exists';
      }
      details = [{ constraint: err.constraint, detail: err.detail }];
    }
    // 23514: check_violation
    else if (err.code === '23514') {
      statusCode = 400;
      code = 'CHECK_VIOLATION';
      if (err.constraint && err.constraint.includes('full_qty')) {
        message = 'Stock quantity cannot fall below zero';
      } else if (err.constraint && err.constraint.includes('empty_qty')) {
        message = 'Empty cylinder quantity cannot fall below zero';
      } else {
        message = 'A database validation check constraint was violated';
      }
      details = [{ constraint: err.constraint }];
    }
    // 23503: foreign_key_violation
    else if (err.code === '23503') {
      statusCode = 400;
      code = 'FOREIGN_KEY_VIOLATION';
      message = 'Referenced related record does not exist';
      details = [{ constraint: err.constraint, detail: err.detail }];
    }
    // 28P01 / ECONNREFUSED etc.
    else if (err.code === 'ECONNREFUSED' || err.code === '28P01') {
      statusCode = 503;
      code = 'DATABASE_UNAVAILABLE';
      message = 'Database service is currently unreachable';
    }
  }
  // 4. Multer file upload errors
  else if (err.name === 'MulterError') {
    statusCode = 400;
    code = 'FILE_UPLOAD_ERROR';
    message = err.message;
    details = [{ field: err.field }];
  }
  // 5. Malformed JSON payload
  else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    code = 'INVALID_JSON';
    message = 'Malformed JSON in request body';
  }

  // Log server errors for backend debugging
  if (statusCode >= 500 && env.nodeEnv !== 'test') {
    console.error('[SERVER ERROR]', err);
  }

  return res.status(statusCode).json({
    error: {
      code,
      message,
      details,
    },
  });
};

module.exports = errorHandler;
