import api from './client';

export const swapApi = {
  /** GET /sales/swaps?date= -> view swap sales */
  async getAll(date) {
    const response = await api.get('/sales/swaps', {
      params: date ? { date } : {},
    });
    return response.data.data;
  },

  /** POST /sales/swaps -> record walk-in swap sale */
  async create(payload) {
    const response = await api.post('/sales/swaps', payload);
    return response.data.data;
  },
};

export default swapApi;
