/**
 * Dashboard Controller.
 * Keeps controllers thin: delegates business logic to dashboard.service.
 */
const dashboardService = require('../services/dashboard.service');

const getDashboard = async (req, res, next) => {
  try {
    const summary = await dashboardService.getDashboardSummary();
    return res.status(200).json({
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
};
