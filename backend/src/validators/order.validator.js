/**
 * Zod validation schemas for order placement and management.
 */
const { z } = require('zod');

const orderItemSchema = z.object({
  product_id: z.coerce
    .number({
      required_error: 'Product ID is required for each item',
      invalid_type_error: 'Product ID must be a valid number',
    })
    .int('Product ID must be an integer')
    .positive('Product ID must be a positive integer'),
  quantity: z.coerce
    .number({
      required_error: 'Quantity is required for each item',
      invalid_type_error: 'Quantity must be a valid number',
    })
    .int('Quantity must be an integer')
    .positive('Quantity must be greater than zero'),
  swap: z.boolean().default(false),
});

const createOrderSchema = z.object({
  source: z.enum(['online', 'phone']).optional(),
  customer_id: z.coerce
    .number({ invalid_type_error: 'Customer ID must be a valid number' })
    .int('Customer ID must be an integer')
    .positive('Customer ID must be a positive integer')
    .optional(),
  delivery_address: z
    .string()
    .trim()
    .min(3, 'Delivery address must be at least 3 characters long')
    .optional(),
  delivery_fee: z.coerce
    .number({ invalid_type_error: 'Delivery fee must be a valid number' })
    .min(0, 'Delivery fee cannot be negative')
    .default(0),
  items: z.array(orderItemSchema).min(1, 'Order must contain at least one item').optional(),
});

const confirmOrderSchema = z.object({
  delivery_fee: z.coerce
    .number({ invalid_type_error: 'Delivery fee must be a valid number' })
    .min(0, 'Delivery fee cannot be negative')
    .optional(),
});

const assignRiderSchema = z.object({
  rider_id: z.coerce
    .number({
      required_error: 'Rider ID is required',
      invalid_type_error: 'Rider ID must be a valid number',
    })
    .int('Rider ID must be an integer')
    .positive('Rider ID must be a positive integer'),
});

const updateStatusSchema = z.object({
  status: z.enum(['out_for_delivery', 'delivered', 'cancelled'], {
    required_error: 'Status is required',
    invalid_type_error: "Status must be 'out_for_delivery', 'delivered', or 'cancelled'",
  }),
});

const orderIdParamSchema = z.object({
  id: z.coerce
    .number({
      required_error: 'Order ID is required',
      invalid_type_error: 'Order ID must be a valid number',
    })
    .int('Order ID must be an integer')
    .positive('Order ID must be a positive integer'),
});

const getOrdersQuerySchema = z.object({
  status: z
    .enum(['pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled'])
    .optional(),
  source: z.enum(['online', 'phone']).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date parameter must follow YYYY-MM-DD format')
    .optional(),
});

module.exports = {
  createOrderSchema,
  confirmOrderSchema,
  assignRiderSchema,
  updateStatusSchema,
  orderIdParamSchema,
  getOrdersQuerySchema,
};
