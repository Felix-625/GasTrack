/**
 * Orders Controller.
 * Keeps controllers thin: delegates business logic to order.service.
 */
const orderService = require('../services/order.service');

const createOrder = async (req, res, next) => {
  try {
    const result = await orderService.createOrder(req.user, req.body);
    return res.status(201).json({
      message: 'Order placed successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getAllOrders(req.query);
    return res.status(200).json({
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

const getCustomerOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getCustomerOrders(req.user.id);
    return res.status(200).json({
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

const getRiderOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getRiderOrders(req.user.id);
    return res.status(200).json({
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

const confirmOrder = async (req, res, next) => {
  try {
    const updated = await orderService.confirmOrder(req.params.id, req.body.delivery_fee);
    return res.status(200).json({
      message: 'Order confirmed successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const assignRider = async (req, res, next) => {
  try {
    const result = await orderService.assignRider(req.params.id, req.body.rider_id);
    return res.status(200).json({
      message: 'Rider assigned successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const updated = await orderService.updateOrderStatus(req.params.id, req.body.status, req.user);
    return res.status(200).json({
      message: `Order status updated to '${req.body.status}' successfully`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getCustomerOrders,
  getRiderOrders,
  confirmOrder,
  assignRider,
  updateOrderStatus,
};
