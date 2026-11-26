/**
 * Inventory Routes.
 * Restricted to staff and owner roles.
 */
const express = require('express');
const router = express.Router();

const inventoryController = require('../controllers/inventory.controller');
const { validateBody } = require('../middleware/validate');
const { createDeliverySchema } = require('../validators/inventory.validator');
const { authenticate, authorize } = require('../middleware/auth');

// All inventory endpoints require authentication and 'owner' or 'staff' role
router.use(authenticate, authorize('owner', 'staff'));

// GET /api/inventory - View all inventory with full/empty quantities and low-stock flags
router.get('/', inventoryController.getInventory);

// POST /api/inventory/deliveries - Record supplier stock delivery
router.post('/deliveries', validateBody(createDeliverySchema), inventoryController.recordDelivery);

module.exports = router;
