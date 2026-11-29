/**
 * Swap Sales Controller.
 * Keeps controllers thin: delegates business logic to swap.service.
 */
const swapService = require('../services/swap.service');

const createSwapSale = async (req, res, next) => {
  try {
    const result = await swapService.recordSwapSale({
      product_id: req.body.product_id,
      customer_id: req.body.customer_id,
      quantity: req.body.quantity,
      swap: req.body.swap !== undefined ? req.body.swap : true,
      recorded_by: req.user.id,
    });

    return res.status(201).json({
      message: 'Swap sale recorded successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getSwapSales = async (req, res, next) => {
  try {
    const result = await swapService.getSwapSales(req.query.date);
    return res.status(200).json({
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSwapSale,
  getSwapSales,
};
