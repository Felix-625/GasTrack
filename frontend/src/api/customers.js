import api from './client';

export const customerApi = {
  /** GET /customers?q= -> search customers */
  async search(query = '') {
    const response = await api.get('/customers', {
      params: query ? { q: query } : {},
    });
    return response.data.data;
  },

  /** GET /customers/:id */
  async getById(id) {
    const response = await api.get(`/customers/${id}`);
    return response.data.data;
  },

  /** POST /customers -> create walk-in or phone customer */
  async create(payload) {
    const response = await api.post('/customers', payload);
    return response.data.data;
  },

  /** PUT /customers/:id -> update customer */
  async update(id, payload) {
    const response = await api.put(`/customers/${id}`, payload);
    return response.data.data;
  },
};

export default customerApi;
