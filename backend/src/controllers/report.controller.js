/**
 * Sales Report Controller (Owner only).
 * Keeps controllers thin: delegates business logic to report.service.
 */
const reportService = require('../services/report.service');

const getSalesReport = async (req, res, next) => {
  try {
    const report = await reportService.getSalesReport(req.query);
    return res.status(200).json({
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSalesReport,
};
