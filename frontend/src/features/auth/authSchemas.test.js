import { describe, it, expect } from 'vitest';
import { loginSchema, registerSchema } from './authSchemas';

describe('authSchemas (Phase 2)', () => {
  it('validates correct login credentials', () => {
    const valid = loginSchema.safeParse({
      username: 'cust_john',
      password: 'CustomerPassword123!',
    });
    expect(valid.success).toBe(true);
  });

  it('rejects empty username or short password in login', () => {
    const invalid = loginSchema.safeParse({
      username: '',
      password: '',
    });
    expect(invalid.success).toBe(false);
  });

  it('validates registration input adhering to Philippine phone numbers', () => {
    const valid = registerSchema.safeParse({
      full_name: 'John Dela Cruz',
      contact_number: '09171234567',
      address: '123 Rizal St, Makati City',
      username: 'johndc',
      password: 'Password123!',
    });
    expect(valid.success).toBe(true);
  });

  it('rejects short passwords and invalid usernames in registration', () => {
    const shortPass = registerSchema.safeParse({
      full_name: 'John Dela Cruz',
      contact_number: '09171234567',
      address: '123 Rizal St, Makati City',
      username: 'johndc',
      password: '123',
    });
    expect(shortPass.success).toBe(false);

    const badUsername = registerSchema.safeParse({
      full_name: 'John Dela Cruz',
      contact_number: '09171234567',
      address: '123 Rizal St, Makati City',
      username: 'john!@#',
      password: 'Password123!',
    });
    expect(badUsername.success).toBe(false);
  });
});
