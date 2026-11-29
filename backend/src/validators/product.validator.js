/**
 * Zod validation schemas for products.
 * Handles both JSON payloads and multipart/form-data string coercions.
 */
const { z } = require('zod');

const createProductSchema = z.object({
  brand: z
    .string({ required_error: 'Brand is required' })
    .trim()
    .min(1, 'Brand cannot be empty')
    .max(50, 'Brand cannot exceed 50 characters'),
  size: z
    .string({ required_error: 'Size is required' })
    .trim()
    .min(1, 'Size cannot be empty')
    .max(20, 'Size cannot exceed 20 characters'),
  price: z.coerce
    .number({
      required_error: 'Price is required',
      invalid_type_error: 'Price must be a valid number',
    })
    .positive('Price must be greater than zero'),
  deposit_price: z.coerce
    .number({
      invalid_type_error: 'Deposit price must be a valid number',
    })
    .min(0, 'Deposit price cannot be negative')
    .default(0),
  min_stock: z.coerce
    .number({
      invalid_type_error: 'Minimum stock must be a valid number',
    })
    .int('Minimum stock must be an integer')
    .min(0, 'Minimum stock cannot be negative')
    .default(5),
  is_listed: z
    .preprocess((val) => {
      if (typeof val === 'string') return val === 'true' || val === '1';
      if (typeof val === 'boolean') return val;
      return true;
    }, z.boolean())
    .default(true),
  photo_url: z.string().trim().optional(),
});

const updateProductSchema = z.object({
  brand: z
    .string()
    .trim()
    .min(1, 'Brand cannot be empty')
    .max(50, 'Brand cannot exceed 50 characters')
    .optional(),
  size: z
    .string()
    .trim()
    .min(1, 'Size cannot be empty')
    .max(20, 'Size cannot exceed 20 characters')
    .optional(),
  price: z.coerce
    .number({ invalid_type_error: 'Price must be a valid number' })
    .positive('Price must be greater than zero')
    .optional(),
  deposit_price: z.coerce
    .number({ invalid_type_error: 'Deposit price must be a valid number' })
    .min(0, 'Deposit price cannot be negative')
    .optional(),
  min_stock: z.coerce
    .number({ invalid_type_error: 'Minimum stock must be a valid number' })
    .int('Minimum stock must be an integer')
    .min(0, 'Minimum stock cannot be negative')
    .optional(),
  is_listed: z
    .preprocess((val) => {
      if (typeof val === 'string') return val === 'true' || val === '1';
      if (typeof val === 'boolean') return val;
      return undefined;
    }, z.boolean().optional())
    .optional(),
  photo_url: z.string().trim().optional(),
});

const productIdParamSchema = z.object({
  id: z.coerce
    .number({
      required_error: 'Product ID is required',
      invalid_type_error: 'Product ID must be a valid number',
    })
    .int('Product ID must be an integer')
    .positive('Product ID must be a positive integer'),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  productIdParamSchema,
};
