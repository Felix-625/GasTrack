/**
 * Authentication resource.
 * Each function returns the useful `data` payload, not the full axios response.
 */

import api from './client';

export const authApi = {
  /** POST /auth/login -> { token, user, customer } */
  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    return response.data.data;
  },

  /** POST /auth/register -> { token, user, customer } */
  async register(payload) {
    const response = await api.post('/auth/register', payload);
    return response.data.data;
  },

  /** GET /auth/me -> { user, customer } */
  async me() {
    const response = await api.get('/auth/me');
    return response.data.data;
  },

  /** PUT /auth/profile -> { user, customer } */
  async updateProfile(payload) {
    const response = await api.put('/auth/profile', payload);
    return response.data.data;
  },
};

export default authApi;
