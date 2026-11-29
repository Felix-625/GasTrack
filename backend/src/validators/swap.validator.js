/**
 * Zod validation schemas for swap sales.
 */
const { z } = require('zod');

const createSwapSaleSchema = z.object({
  product_id: z.coerce
    .number({
      required_error: 'Product ID is required',
      invalid_type_error: 'Product ID must be a valid number',
    })
    .int('Product ID must be an integer')
    .positive('Product ID must be a positive integer'),
  customer_id: z.coerce
    .number({ invalid_type_error: 'Customer ID must be a valid number' })
    .int('Customer ID must be an integer')
    .positive('Customer ID must be a positive integer')
    .nullable()
    .optional(),
  quantity: z.coerce
    .number({
      required_error: 'Quantity is required',
      invalid_type_error: 'Quantity must be a valid number',
    })
    .int('Quantity must be an integer')
    .positive('Quantity must be greater than zero'),
  swap: z.boolean().default(true),
});

const getSwapSalesQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date parameter must follow YYYY-MM-DD format')
    .optional(),
});

module.exports = {
  createSwapSaleSchema,
  getSwapSalesQuerySchema,
};
