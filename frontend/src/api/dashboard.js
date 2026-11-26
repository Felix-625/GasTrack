import api from './client';

export const dashboardApi = {
  /** GET /dashboard -> live store summary metrics */
  async getSummary() {
    const response = await api.get('/dashboard');
    return response.data.data;
  },
};

export default dashboardApi;
