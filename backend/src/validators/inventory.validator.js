/**
 * Zod validation schemas for inventory and supplier deliveries.
 */
const { z } = require('zod');

const createDeliverySchema = z.object({
  product_id: z.coerce
    .number({
      required_error: 'Product ID is required',
      invalid_type_error: 'Product ID must be a valid number',
    })
    .int('Product ID must be an integer')
    .positive('Product ID must be a positive integer'),
  quantity: z.coerce
    .number({
      required_error: 'Quantity is required',
      invalid_type_error: 'Quantity must be a valid number',
    })
    .int('Quantity must be an integer')
    .positive('Quantity must be greater than zero'),
  delivery_date: z
    .string()
    .optional()
    .refine((val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val), {
      message: 'Delivery date must follow YYYY-MM-DD format',
    }),
});

module.exports = {
  createDeliverySchema,
};
