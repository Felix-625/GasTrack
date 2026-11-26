/**
 * Small helpers for turning backend errors into friendly UI messages.
 *
 * The backend always answers errors in this shape:
 * { error: { code, message, details: [{ field, message }] } }
 */

export function getApiError(error) {
  return error?.response?.data?.error || null;
}

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const status = error?.response?.status;
  const apiError = getApiError(error);

  if (status === 429) {
    return apiError?.message || 'Too many attempts. Please wait a moment and try again.';
  }

  if (status === 401 && !error?.config?.url?.includes('/auth/login')) {
    return 'Your session has expired. Please sign in again.';
  }

  return apiError?.message || error?.message || fallback;
}

/**
 * Convert backend validation details into react-hook-form-friendly field errors.
 * @returns {Array<{ field: string, message: string }>}
 */
export function getFieldErrors(error) {
  const details = getApiError(error)?.details;
  if (!Array.isArray(details)) return [];

  return details
    .filter((detail) => detail && typeof detail.field === 'string' && detail.message)
    .map((detail) => ({ field: detail.field, message: detail.message }));
}

/** Network failures have no response at all. */
export function isNetworkError(error) {
  return Boolean(error) && !error.response;
}
