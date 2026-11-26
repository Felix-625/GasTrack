import { describe, it, expect } from 'vitest';
import { getOrderStatusLabel, getOrderStepIndex, ORDER_STEPS, CUSTOMER_ORDER_FILTERS } from './orderStatus';

describe('orderStatus (Phase 3 & 4)', () => {
  it('maps order statuses to readable labels', () => {
    expect(getOrderStatusLabel('pending')).toBe('Pending');
    expect(getOrderStatusLabel('confirmed')).toBe('Confirmed');
    expect(getOrderStatusLabel('out_for_delivery')).toBe('Out for delivery');
    expect(getOrderStatusLabel('delivered')).toBe('Delivered');
    expect(getOrderStatusLabel('cancelled')).toBe('Cancelled');
  });

  it('determines proper order step indices', () => {
    expect(getOrderStepIndex('pending')).toBe(0);
    expect(getOrderStepIndex('confirmed')).toBe(1);
    expect(getOrderStepIndex('out_for_delivery')).toBe(2);
    expect(getOrderStepIndex('delivered')).toBe(3);
    expect(getOrderStepIndex('unknown')).toBe(-1);
  });

  it('has valid filter matches', () => {
    const onTheWayFilter = CUSTOMER_ORDER_FILTERS.find((f) => f.key === 'on_the_way');
    expect(onTheWayFilter.matches({ status: 'confirmed' })).toBe(true);
    expect(onTheWayFilter.matches({ status: 'out_for_delivery' })).toBe(true);
    expect(onTheWayFilter.matches({ status: 'delivered' })).toBe(false);
  });
});
