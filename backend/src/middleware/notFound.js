/**
 * 404 Not Found Middleware.
 * Catches any request targeting an undefined API endpoint.
 */
const ApiError = require('../utils/apiError');

const notFound = (req, res, next) => {
  next(ApiError.notFound(`Endpoint ${req.method} ${req.originalUrl} does not exist`));
};

module.exports = notFound;
