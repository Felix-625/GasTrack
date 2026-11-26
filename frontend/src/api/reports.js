import api from './client';

export const reportApi = {
  /** GET /reports/sales?from=&to= -> sales report with daily and monthly totals */
  async getSalesReport(params = {}) {
    const response = await api.get('/reports/sales', { params });
    return response.data.data;
  },
};

export default reportApi;
