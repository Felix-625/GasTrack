/**
 * Cart Routes.
 * Restricted strictly to users with the 'customer' role.
 */
const express = require('express');
const router = express.Router();

const cartController = require('../controllers/cart.controller');
const { validateBody, validateParams } = require('../middleware/validate');
const {
  addToCartSchema,
  updateCartItemSchema,
  cartItemIdParamSchema,
} = require('../validators/cart.validator');
const { authenticate, authorize } = require('../middleware/auth');

// All cart endpoints require an authenticated customer
router.use(authenticate, authorize('customer'));

// GET /api/cart - Fetch current customer's shopping cart
router.get('/', cartController.getCart);

// POST /api/cart - Add item to cart (or update quantity)
router.post('/', validateBody(addToCartSchema), cartController.addToCart);

// PUT /api/cart/:itemId - Update item quantity or swap preference
router.put(
  '/:itemId',
  validateParams(cartItemIdParamSchema),
  validateBody(updateCartItemSchema),
  cartController.updateCartItem
);

// DELETE /api/cart/:itemId - Remove item from cart
router.delete('/:itemId', validateParams(cartItemIdParamSchema), cartController.removeFromCart);

module.exports = router;
