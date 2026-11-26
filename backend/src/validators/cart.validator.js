/**
 * Zod validation schemas for cart operations (Customer only).
 */
const { z } = require('zod');

const addToCartSchema = z.object({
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
  swap: z.boolean().default(false),
});

const updateCartItemSchema = z
  .object({
    quantity: z.coerce
      .number({ invalid_type_error: 'Quantity must be a valid number' })
      .int('Quantity must be an integer')
      .positive('Quantity must be greater than zero')
      .optional(),
    swap: z.boolean().optional(),
  })
  .refine((data) => data.quantity !== undefined || data.swap !== undefined, {
    message: 'At least one field (quantity or swap) must be provided to update',
  });

const cartItemIdParamSchema = z.object({
  itemId: z.coerce
    .number({
      required_error: 'Cart item ID is required',
      invalid_type_error: 'Cart item ID must be a valid number',
    })
    .int('Cart item ID must be an integer')
    .positive('Cart item ID must be a positive integer'),
});

module.exports = {
  addToCartSchema,
  updateCartItemSchema,
  cartItemIdParamSchema,
};
