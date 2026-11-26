/**
 * Formatting utilities for GasTrack frontend.
 * Enforces Philippine Peso (PHP) formatting and Asia/Manila timezone dates.
 */

// Derive the backend origin from VITE_API_URL so there is one source of truth
// for "http://localhost:5000/api" -> "http://localhost:5000".
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_ORIGIN =
  import.meta.env.VITE_BACKEND_URL || API_URL.replace(/\/api\/?$/, '');

/**
 * Format a numeric value to Philippine Peso format (e.g., PHP 1,250.00).
 * @param {number|string|null|undefined} amount 
 * @returns {string}
 */
export function formatMoney(amount) {
  const num = typeof amount === 'string' ? parseFloat(amount) : Number(amount);
  if (isNaN(num)) return 'PHP 0.00';

  const formatted = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    currencyDisplay: 'code',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);

  // Intl formats as "PHP 1,250.00"
  return formatted;
}

/**
 * Format date string into readable Manila date (e.g., Nov 17, 2026).
 * @param {string|Date|null|undefined} date 
 * @returns {string}
 */
export function formatDate(date) {
  if (!date) return '—';
  try {
    return new Intl.DateTimeFormat('en-PH', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));
  } catch {
    return '—';
  }
}

/**
 * Format timestamp into readable Manila date & time (e.g., Nov 17, 2026, 08:30 PM).
 * @param {string|Date|null|undefined} date 
 * @returns {string}
 */
export function formatDateTime(date) {
  if (!date) return '—';
  try {
    return new Intl.DateTimeFormat('en-PH', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(date));
  } catch {
    return '—';
  }
}

/**
 * Construct full URL for product image or return null for placeholder rendering.
 * @param {string|null|undefined} photoUrl - relative path like "/uploads/products/image.jpg"
 * @returns {string|null}
 */
export function getProductPhotoUrl(photoUrl) {
  if (!photoUrl) return null;
  if (photoUrl.startsWith('http://') || photoUrl.startsWith('https://')) {
    return photoUrl;
  }
  return `${API_ORIGIN}${photoUrl.startsWith('/') ? '' : '/'}${photoUrl}`;
}
