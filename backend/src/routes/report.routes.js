/**
 * Reports Routes.
 * Restricted strictly to the owner role.
 */
const express = require('express');
const router = express.Router();

const reportController = require('../controllers/report.controller');
const { validateQuery } = require('../middleware/validate');
const { getSalesReportQuerySchema } = require('../validators/report.validator');
const { authenticate, authorize } = require('../middleware/auth');

// All report endpoints require authentication and 'owner' role
router.use(authenticate, authorize('owner'));

// GET /api/reports/sales?from=&to= - Daily and monthly sales analytics
router.get('/sales', validateQuery(getSalesReportQuerySchema), reportController.getSalesReport);

module.exports = router;
