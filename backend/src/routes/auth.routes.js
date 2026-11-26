/**
 * Authentication Routes.
 * Defines endpoints for registration, login, and current-user identity check.
 */
const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const { validateBody } = require('../middleware/validate');
const { registerSchema, loginSchema } = require('../validators/auth.validator');
const { authenticate } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiter');

// Customer self-registration
router.post('/register', validateBody(registerSchema), authController.register);

// User login (rate-limited against brute force)
router.post('/login', loginLimiter, validateBody(loginSchema), authController.login);

// Current user profile verification
router.get('/me', authenticate, authController.getMe);

// Update user profile (name, contact, address, password)
router.put('/profile', authenticate, authController.updateProfile);

module.exports = router;
