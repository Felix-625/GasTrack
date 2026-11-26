/**
 * Customer-facing order labels, timeline steps, and filter chips.
 * Keeping them here keeps My Orders and the checkout receipt consistent.
 */

export const ORDER_STEPS = [
  { key: 'pending', label: 'Pending', hint: 'The store received your order' },
  { key: 'confirmed', label: 'Confirmed', hint: 'The store is preparing your cylinders' },
  {
    key: 'out_for_delivery',
    label: 'Out for delivery',
    hint: 'Your rider is on the way',
  },
  { key: 'delivered', label: 'Delivered', hint: 'Order complete' },
];

export const CUSTOMER_ORDER_FILTERS = [
  { key: 'all', label: 'All', matches: () => true },
  { key: 'pending', label: 'Pending', matches: (order) => order.status === 'pending' },
  {
    key: 'on_the_way',
    label: 'On the way',
    matches: (order) =>
      order.status === 'confirmed' || order.status === 'out_for_delivery',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    matches: (order) => order.status === 'delivered',
  },
  {
    key: 'cancelled',
    label: 'Cancelled',
    matches: (order) => order.status === 'cancelled',
  },
];

export function getOrderStepIndex(status) {
  return ORDER_STEPS.findIndex((step) => step.key === status);
}

export function getOrderStatusLabel(status) {
  if (status === 'out_for_delivery') return 'Out for delivery';
  if (status === 'cancelled') return 'Cancelled';
  return status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown';
}
