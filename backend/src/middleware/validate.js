/**
 * Request validation middleware using Zod.
 * Validates request body, query parameters, or route parameters.
 * Throws ZodError on failure, which is caught by the central errorHandler.
 */

/**
 * Validate request body against a Zod schema.
 * @param {import('zod').ZodSchema} schema 
 */
const validateBody = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body);
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Validate query parameters against a Zod schema.
 * @param {import('zod').ZodSchema} schema 
 */
const validateQuery = (schema) => (req, res, next) => {
  try {
    req.query = schema.parse(req.query);
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Validate URL route parameters against a Zod schema.
 * @param {import('zod').ZodSchema} schema 
 */
const validateParams = (schema) => (req, res, next) => {
  try {
    req.params = schema.parse(req.params);
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  validateBody,
  validateQuery,
  validateParams,
};
