import { describe, it, expect } from 'vitest';
import { formatMoney, formatDate, getProductPhotoUrl } from './format';

describe('format utilities', () => {
  it('formats money in Philippine Peso currency', () => {
    expect(formatMoney(1250)).toMatch(/PHP[\s\u00a0]1,250\.00/);
    expect(formatMoney('850.5')).toMatch(/PHP[\s\u00a0]850\.50/);
    expect(formatMoney(null)).toMatch(/PHP[\s\u00a0]0\.00/);
    expect(formatMoney('invalid')).toBe('PHP 0.00');
  });

  it('formats date in Asia/Manila timezone', () => {
    expect(formatDate(null)).toBe('—');
    const formatted = formatDate('2026-11-17T08:00:00Z');
    expect(formatted).toContain('2026');
  });

  it('resolves product image url properly', () => {
    expect(getProductPhotoUrl(null)).toBeNull();
    expect(getProductPhotoUrl('/uploads/products/gas.jpg')).toContain('/uploads/products/gas.jpg');
    expect(getProductPhotoUrl('http://example.com/gas.jpg')).toBe('http://example.com/gas.jpg');
  });
});
