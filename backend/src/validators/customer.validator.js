/**
 * Zod validation schemas for customer management (Staff & Owner only).
 */
const { z } = require('zod');

const createCustomerSchema = z.object({
  full_name: z
    .string({ required_error: 'Full name is required' })
    .trim()
    .min(1, 'Full name cannot be empty')
    .max(100, 'Full name cannot exceed 100 characters'),
  contact_number: z
    .string({ required_error: 'Contact number is required' })
    .trim()
    .min(7, 'Contact number must be at least 7 digits')
    .max(20, 'Contact number cannot exceed 20 characters')
    .regex(/^[0-9+\-\s()]+$/, 'Contact number contains invalid characters'),
  address: z
    .string({ required_error: 'Address is required' })
    .trim()
    .min(3, 'Address must be at least 3 characters'),
});

const updateCustomerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, 'Full name cannot be empty')
    .max(100, 'Full name cannot exceed 100 characters')
    .optional(),
  contact_number: z
    .string()
    .trim()
    .min(7, 'Contact number must be at least 7 digits')
    .max(20, 'Contact number cannot exceed 20 characters')
    .regex(/^[0-9+\-\s()]+$/, 'Contact number contains invalid characters')
    .optional(),
  address: z
    .string()
    .trim()
    .min(3, 'Address must be at least 3 characters')
    .optional(),
});

const customerIdParamSchema = z.object({
  id: z.coerce
    .number({
      required_error: 'Customer ID is required',
      invalid_type_error: 'Customer ID must be a valid number',
    })
    .int('Customer ID must be an integer')
    .positive('Customer ID must be a positive integer'),
});

const customerSearchQuerySchema = z.object({
  q: z.string().trim().optional(),
});

module.exports = {
  createCustomerSchema,
  updateCustomerSchema,
  customerIdParamSchema,
  customerSearchQuerySchema,
};
