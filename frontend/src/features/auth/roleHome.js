/**
 * Single source of truth for role landing pages and labels.
 * Used by the login redirect, route guards, 403 page, and layouts.
 */

export const ROLE_HOME = {
  owner: '/staff/dashboard',
  staff: '/staff/dashboard',
  rider: '/rider/deliveries',
  customer: '/shop',
};

export const ROLE_LABEL = {
  owner: 'Owner',
  staff: 'Staff',
  rider: 'Rider',
  customer: 'Customer',
};

export function getRoleHome(role) {
  return ROLE_HOME[role] || '/login';
}

export function getRoleLabel(role) {
  return ROLE_LABEL[role] || 'User';
}

