/**
 * Auth storage helpers.
 *
 * The backend returns a 15-minute JWT. We keep the token, the user record,
 * and (for customers) the linked customer profile in localStorage so the app
 * can restore the session after a page refresh.
 *
 * Keeping these helpers in one file means the axios instance, the auth
 * provider, and the route guards all read and write the same keys.
 */

export const AUTH_TOKEN_KEY = 'gastrack_token';
export const AUTH_USER_KEY = 'gastrack_user';
export const AUTH_CUSTOMER_KEY = 'gastrack_customer';

/**
 * Read the saved session.
 * @returns {{ token: string, user: object, customer: object|null } | null}
 */
export function getStoredSession() {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const rawUser = localStorage.getItem(AUTH_USER_KEY);

    if (!token || !rawUser) return null;

    const user = JSON.parse(rawUser);
    const customer = localStorage.getItem(AUTH_CUSTOMER_KEY)
      ? JSON.parse(localStorage.getItem(AUTH_CUSTOMER_KEY))
      : null;

    return { token, user, customer };
  } catch {
    // Corrupted JSON or storage blocked by the browser: treat as signed out.
    return null;
  }
}

/**
 * Persist a successful login/registration response.
 * @param {{ token: string, user: object, customer?: object|null }} session
 */
export function saveSession({ token, user, customer = null }) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));

  if (customer) {
    localStorage.setItem(AUTH_CUSTOMER_KEY, JSON.stringify(customer));
  } else {
    localStorage.removeItem(AUTH_CUSTOMER_KEY);
  }
}

/** Remove every trace of the current session. */
export function clearSession() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
  localStorage.removeItem(AUTH_CUSTOMER_KEY);
}

const LOGOUT_NOTICE_KEY = 'gastrack_logout_notice';

/**
 * Remember why the session ended ("idle" or "expired") so the login screen can
 * explain it. Route guards may replace the URL and drop its query string, so a
 * one-shot sessionStorage flag is more reliable than the query alone.
 */
export function setLogoutNotice(reason) {
  try {
    sessionStorage.setItem(LOGOUT_NOTICE_KEY, reason);
  } catch {
    // Private mode or storage disabled: the notice is optional.
  }
}

/** Read and clear the pending logout notice. */
export function takeLogoutNotice() {
  try {
    const reason = sessionStorage.getItem(LOGOUT_NOTICE_KEY);
    sessionStorage.removeItem(LOGOUT_NOTICE_KEY);
    return reason;
  } catch {
    return null;
  }
}

/**
 * Decode the JWT payload without a library.
 * We only use this to display the session countdown and to know when the
 * token expires. The backend is still the source of truth for validation.
 *
 * @param {string|null|undefined} token
 * @returns {object|null}
 */
export function getTokenPayload(token) {
  if (!token) return null;

  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;

    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );

    return JSON.parse(json);
  } catch {
    return null;
  }
}

/**
 * @param {string|null|undefined} token
 * @returns {number|null} Unix timestamp in milliseconds, or null if unknown.
 */
export function getTokenExpiry(token) {
  const payload = getTokenPayload(token);
  return payload?.exp ? payload.exp * 1000 : null;
}

/** "John Dela Cruz" -> "JD" */
export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return 'GT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

