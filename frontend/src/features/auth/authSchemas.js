/**
 * Client-side zod schemas for the auth screens.
 *
 * These mirror backend/src/validators/auth.validator.js so users get instant
 * feedback. The backend still validates every request independently.
 */

import { z } from 'zod';

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'Username is required'),
  password: z
    .string()
    .min(1, 'Password is required'),
});

export const registerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, 'Full name is required')
    .max(100, 'Full name cannot exceed 100 characters'),
  contact_number: z
    .string()
    .trim()
    .min(7, 'Contact number must be at least 7 digits')
    .max(20, 'Contact number cannot exceed 20 characters')
    .regex(/^[0-9+\-\s()]+$/, 'Use numbers, spaces, +, -, or ( ) only'),
  address: z
    .string()
    .trim()
    .min(3, 'Delivery address is required'),
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username cannot exceed 50 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Use letters, numbers, and underscores only'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
});

