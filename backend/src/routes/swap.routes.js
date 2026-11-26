/**
 * Swap Sales Routes.
 * Restricted to staff and owner roles.
 */
const express = require('express');
const router = express.Router();

const swapController = require('../controllers/swap.controller');
const { validateBody, validateQuery } = require('../middleware/validate');
const {
  createSwapSaleSchema,
  getSwapSalesQuerySchema,
} = require('../validators/swap.validator');
const { authenticate, authorize } = require('../middleware/auth');

// All swap sales routes require authentication and staff or owner permissions
router.use(authenticate, authorize('owner', 'staff'));

// POST /api/sales/swaps - Record over-the-counter cylinder swap sale
router.post('/swaps', validateBody(createSwapSaleSchema), swapController.createSwapSale);

// GET /api/sales/swaps?date= - View swap sales (optionally filtered by YYYY-MM-DD)
router.get('/swaps', validateQuery(getSwapSalesQuerySchema), swapController.getSwapSales);

module.exports = router;
