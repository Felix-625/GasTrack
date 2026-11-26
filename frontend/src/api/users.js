import api from './client';

export const userApi = {
  /** GET /users/riders -> active riders list (Staff & Owner) */
  async getRiders() {
    const response = await api.get('/users/riders');
    return response.data.data;
  },

  /** GET /users -> all staff/riders (Owner only) */
  async getAll() {
    const response = await api.get('/users');
    return response.data.data;
  },

  /** POST /users -> create staff or rider (Owner only) */
  async create(payload) {
    const response = await api.post('/users', payload);
    return response.data.data;
  },

  /** PATCH /users/:id/status -> activate/deactivate user (Owner only) */
  async updateStatus(id, isActive) {
    const response = await api.patch(`/users/${id}/status`, { is_active: isActive });
    return response.data.data;
  },
};

export default userApi;
