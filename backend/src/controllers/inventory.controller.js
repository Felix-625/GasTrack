/**
 * Inventory Controller.
 * Keeps controllers thin: delegates business logic to inventory.service.
 */
const inventoryService = require('../services/inventory.service');

const getInventory = async (req, res, next) => {
  try {
    const items = await inventoryService.getInventory();
    return res.status(200).json({
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

const recordDelivery = async (req, res, next) => {
  try {
    const result = await inventoryService.recordDelivery({
      product_id: req.body.product_id,
      quantity: req.body.quantity,
      delivery_date: req.body.delivery_date,
      recorded_by: req.user.id,
    });

    return res.status(201).json({
      message: 'Supplier delivery recorded successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInventory,
  recordDelivery,
};
