/**
 * Zod validation schemas for user management (Owner only).
 */
const { z } = require('zod');

// Schema for owner creating staff or rider accounts
const createUserSchema = z.object({
  full_name: z
    .string({ required_error: 'Full name is required' })
    .trim()
    .min(1, 'Full name cannot be empty')
    .max(100, 'Full name cannot exceed 100 characters'),
  username: z
    .string({ required_error: 'Username is required' })
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username cannot exceed 50 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(6, 'Password must be at least 6 characters long'),
  role: z.enum(['staff', 'rider'], {
    required_error: 'Role is required',
    invalid_type_error: "Role must be either 'staff' or 'rider'",
  }),
});

module.exports = {
  createUserSchema,
};
