/**
 * Customer Controller.
 * Keeps controllers thin: delegates business logic to customer.service.
 */
const customerService = require('../services/customer.service');

const getCustomers = async (req, res, next) => {
  try {
    const customers = await customerService.searchCustomers(req.query.q);
    return res.status(200).json({
      data: customers,
    });
  } catch (error) {
    next(error);
  }
};

const getCustomerById = async (req, res, next) => {
  try {
    const customer = await customerService.getCustomerById(req.params.id);
    return res.status(200).json({
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};

const createCustomer = async (req, res, next) => {
  try {
    const newCustomer = await customerService.createCustomer(req.body);
    return res.status(201).json({
      message: 'Customer created successfully',
      data: newCustomer,
    });
  } catch (error) {
    next(error);
  }
};

const updateCustomer = async (req, res, next) => {
  try {
    const updated = await customerService.updateCustomer(req.params.id, req.body);
    return res.status(200).json({
      message: 'Customer updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
};
