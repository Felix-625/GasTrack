/**
 * Cart Controller (Customer only).
 * Keeps controllers thin: delegates business logic to cart.service.
 */
const cartService = require('../services/cart.service');

const getCart = async (req, res, next) => {
  try {
    const cart = await cartService.getCart(req.user.id);
    return res.status(200).json({
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const item = await cartService.addToCart(req.user.id, req.body);
    return res.status(201).json({
      message: 'Item added to cart successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const updated = await cartService.updateCartItem(req.user.id, req.params.itemId, req.body);
    return res.status(200).json({
      message: 'Cart item updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const removeFromCart = async (req, res, next) => {
  try {
    const result = await cartService.removeFromCart(req.user.id, req.params.itemId);
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
};
