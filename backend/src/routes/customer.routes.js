/**
 * Customer Management Routes.
 * Restricted to staff and owner roles to comply with Data Privacy Act of 2012.
 */
const express = require('express');
const router = express.Router();

const customerController = require('../controllers/customer.controller');
const { validateBody, validateParams, validateQuery } = require('../middleware/validate');
const {
  createCustomerSchema,
  updateCustomerSchema,
  customerIdParamSchema,
  customerSearchQuerySchema,
} = require('../validators/customer.validator');
const { authenticate, authorize } = require('../middleware/auth');

// All customer routes require authentication and staff or owner permissions
router.use(authenticate, authorize('owner', 'staff'));

// GET /api/customers?q= - Search customers by name or contact number
router.get('/', validateQuery(customerSearchQuerySchema), customerController.getCustomers);

// GET /api/customers/:id - Retrieve customer by ID
router.get('/:id', validateParams(customerIdParamSchema), customerController.getCustomerById);

// POST /api/customers - Create walk-in or phone customer
router.post('/', validateBody(createCustomerSchema), customerController.createCustomer);

// PUT /api/customers/:id - Update customer profile
router.put(
  '/:id',
  validateParams(customerIdParamSchema),
  validateBody(updateCustomerSchema),
  customerController.updateCustomer
);

module.exports = router;
