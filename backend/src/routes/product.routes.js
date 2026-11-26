/**
 * Product Routes.
 * Defines public catalog browsing and staff/owner product management endpoints.
 */
const express = require('express');
const router = express.Router();

const productController = require('../controllers/product.controller');
const upload = require('../middleware/upload');
const { validateBody, validateParams } = require('../middleware/validate');
const {
  createProductSchema,
  updateProductSchema,
  productIdParamSchema,
} = require('../validators/product.validator');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

// Public / Customer browsing (upgrades view to full stock if logged in as staff/owner)
router.get('/', optionalAuth, productController.getProducts);

// Get single product by ID
router.get('/:id', optionalAuth, validateParams(productIdParamSchema), productController.getProductById);

// Create new product with optional photo upload (Staff & Owner only)
router.post(
  '/',
  authenticate,
  authorize('owner', 'staff'),
  upload.single('photo'),
  validateBody(createProductSchema),
  productController.createProduct
);

// Update existing product with optional photo replacement (Staff & Owner only)
router.put(
  '/:id',
  authenticate,
  authorize('owner', 'staff'),
  upload.single('photo'),
  validateParams(productIdParamSchema),
  validateBody(updateProductSchema),
  productController.updateProduct
);

module.exports = router;
