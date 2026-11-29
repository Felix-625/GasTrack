/**
 * GasTrack axios instance.
 *
 * - One configured instance for the whole app.
 * - Request interceptor: attaches the Bearer token from localStorage.
 * - Response interceptor: on a 401 (except a failed login attempt), clears the
 *   session and broadcasts "gastrack:session-expired" so AuthProvider can
 *   show a message and return the user to the login screen.
 */

import axios from 'axios';
import { AUTH_TOKEN_KEY } from '../features/auth/authStorage';

/** API base URL comes from frontend/.env -> VITE_API_URL. Ensures trailing /api */
const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const API_URL = rawApiUrl.replace(/\/+$/, '').endsWith('/api')
  ? rawApiUrl.replace(/\/+$/, '')
  : `${rawApiUrl.replace(/\/+$/, '')}/api`;

/**
 * Backend origin used for /uploads product photos.
 * "https://.../api" -> "https://..."
 */
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');

export const SESSION_EXPIRED_EVENT = 'gastrack:session-expired';

const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 1. Attach the JWT to every request that has one.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // When sending FormData, delete Content-Type header so Axios and the browser
    // generate the correct 'multipart/form-data; boundary=...' header automatically.
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// 2. Handle expired/invalid sessions centrally.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isLoginAttempt = requestUrl.includes('/auth/login');

    if (status === 401 && !isLoginAttempt) {
      // The provider owns storage cleanup and navigation. We only broadcast,
      // which prevents this module from importing React Router.
      window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
    }

    return Promise.reject(error);
  }
);

export default api;
