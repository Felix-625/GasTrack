/**
 * Orders Routes.
 * Implements role-based workflows for customer ordering, staff confirmation/assignment,
 * and rider status updates.
 */
const express = require('express');
const router = express.Router();

const orderController = require('../controllers/order.controller');
const { validateBody, validateParams, validateQuery } = require('../middleware/validate');
const {
  createOrderSchema,
  confirmOrderSchema,
  assignRiderSchema,
  updateStatusSchema,
  orderIdParamSchema,
  getOrdersQuerySchema,
} = require('../validators/order.validator');
const { authenticate, authorize } = require('../middleware/auth');

// All order endpoints require authentication
router.use(authenticate);

// POST /api/orders - Customer places order (online) or staff encodes order (phone)
router.post(
  '/',
  authorize('customer', 'staff', 'owner'),
  validateBody(createOrderSchema),
  orderController.createOrder
);

// GET /api/orders - Staff and owner view all orders (with status, source, date filters)
router.get(
  '/',
  authorize('owner', 'staff'),
  validateQuery(getOrdersQuerySchema),
  orderController.getAllOrders
);

// GET /api/orders/mine - Customer views their own orders and delivery status
router.get('/mine', authorize('customer'), orderController.getCustomerOrders);

// GET /api/orders/assigned - Rider views orders assigned exclusively to them
router.get('/assigned', authorize('rider'), orderController.getRiderOrders);

// PUT /api/orders/:id/confirm - Staff/owner confirms pending order (optional delivery_fee)
router.put(
  '/:id/confirm',
  authorize('owner', 'staff'),
  validateParams(orderIdParamSchema),
  validateBody(confirmOrderSchema),
  orderController.confirmOrder
);

// PUT /api/orders/:id/assign - Staff/owner assigns rider to order
router.put(
  '/:id/assign',
  authorize('owner', 'staff'),
  validateParams(orderIdParamSchema),
  validateBody(assignRiderSchema),
  orderController.assignRider
);

// PUT /api/orders/:id/status - Rider sets out_for_delivery / delivered; Staff/owner sets cancelled
router.put(
  '/:id/status',
  authorize('rider', 'owner', 'staff'),
  validateParams(orderIdParamSchema),
  validateBody(updateStatusSchema),
  orderController.updateOrderStatus
);

module.exports = router;
