/**
 * User Management Routes.
 * Restricted to users with the 'owner' role, with /riders accessible to staff.
 */
const express = require('express');
const router = express.Router();

const userController = require('../controllers/user.controller');
const { validateBody } = require('../middleware/validate');
const { createUserSchema } = require('../validators/user.validator');
const { authenticate, authorize } = require('../middleware/auth');

// All endpoints in this router require authentication
router.use(authenticate);

// GET /api/users/riders - List active riders for assignment (Staff & Owner)
router.get('/riders', authorize('owner', 'staff'), userController.getRiders);

// GET /api/users - List all system users (Owner only)
router.get('/', authorize('owner'), userController.getUsers);

// POST /api/users - Create a new staff or rider account (Owner only)
router.post('/', authorize('owner'), validateBody(createUserSchema), userController.createUser);

// PATCH /api/users/:id/status - Toggle user active/inactive status (Owner only)
router.patch('/:id/status', authorize('owner'), userController.updateUserStatus);

module.exports = router;
