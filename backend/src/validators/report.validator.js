/**
 * Zod validation schemas for report query parameters.
 */
const { z } = require('zod');

const getSalesReportQuerySchema = z
  .object({
    from: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'From date must follow YYYY-MM-DD format')
      .optional(),
    to: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'To date must follow YYYY-MM-DD format')
      .optional(),
  })
  .refine(
    (data) => {
      if (data.from && data.to) {
        return new Date(data.from) <= new Date(data.to);
      }
      return true;
    },
    {
      message: "'from' date cannot be after 'to' date",
      path: ['from'],
    }
  );

module.exports = {
  getSalesReportQuerySchema,
};
