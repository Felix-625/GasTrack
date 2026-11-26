/**
 * User Management Controller (Owner only).
 * Keeps controllers thin: delegates business logic to user.service.
 */
const userService = require('../services/user.service');

const getUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    return res.status(200).json({
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

const createUser = async (req, res, next) => {
  try {
    const newUser = await userService.createUser(req.body);
    return res.status(201).json({
      message: 'User created successfully',
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
};

const getRiders = async (req, res, next) => {
  try {
    const riders = await userService.getRiders();
    return res.status(200).json({
      data: riders,
    });
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const updated = await userService.updateUserStatus(
      req.params.id,
      req.body.is_active,
      req.user.id
    );
    return res.status(200).json({
      message: 'User status updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  createUser,
  getRiders,
  updateUserStatus,
};
