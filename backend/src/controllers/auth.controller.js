/**
 * Authentication Controller.
 * Keeps controllers thin: delegates business logic to auth.service.
 */
const authService = require('../services/auth.service');

const register = async (req, res, next) => {
  try {
    const result = await authService.registerCustomer(req.body);
    return res.status(201).json({
      message: 'Customer registered successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    return res.status(200).json({
      message: 'Login successful',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const profile = await authService.getMeProfile(req.user.id);
    return res.status(200).json({
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const updated = await authService.updateProfile(req.user.id, req.body);
    return res.status(200).json({
      message: 'Profile updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
};
