/**
 * Health check controller.
 * Keeps controllers thin: delegates business logic to health.service.
 */
const healthService = require('../services/health.service');

const getHealth = async (req, res, next) => {
  try {
    const health = await healthService.checkHealth();
    const statusCode = health.status === 'ok' ? 200 : 503;
    return res.status(statusCode).json(health);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHealth,
};
