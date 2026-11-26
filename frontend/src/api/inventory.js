import api from './client';

export const inventoryApi = {
  /** GET /inventory -> full_qty, empty_qty, min_stock, low_stock */
  async getAll() {
    const response = await api.get('/inventory');
    return response.data.data;
  },

  /** POST /inventory/deliveries -> record supplier stock delivery */
  async recordDelivery(payload) {
    const response = await api.post('/inventory/deliveries', payload);
    return response.data.data;
  },
};

export default inventoryApi;
