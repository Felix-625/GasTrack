/**
 * Dashboard Routes.
 * Restricted to staff and owner roles.
 */
const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboard.controller');
const { authenticate, authorize } = require('../middleware/auth');

// All dashboard endpoints require authentication and 'owner' or 'staff' role
router.use(authenticate, authorize('owner', 'staff'));

// GET /api/dashboard - Live store metrics (today's sales, pending orders, low stock items)
router.get('/', dashboardController.getDashboard);

module.exports = router;
