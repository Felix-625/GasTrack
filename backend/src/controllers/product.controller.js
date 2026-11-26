/**
 * Product Controller.
 * Keeps controllers thin: delegates business logic to product.service.
 */
const productService = require('../services/product.service');

const getProducts = async (req, res, next) => {
  try {
    const products = await productService.getAllProducts(req.user?.role || null);
    return res.status(200).json({
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id, req.user?.role || null);
    return res.status(200).json({
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const newProduct = await productService.createProduct(req.body, req.file || null);
    return res.status(201).json({
      message: 'Product created successfully',
      data: newProduct,
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const updated = await productService.updateProduct(req.params.id, req.body, req.file || null);
    return res.status(200).json({
      message: 'Product updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
};
