/**
 * Product catalog resource.
 *
 * The same endpoints serve customers and staff; the backend returns the short
 * customer shape (in_stock boolean) unless the caller is staff/owner.
 */

import api from './client';

export const productApi = {
  /** GET /products -> [{ id, brand, size, price, photo_url, in_stock }] */
  async getAll() {
    const response = await api.get('/products');
    return response.data.data;
  },

  /** GET /products/:id -> { id, brand, size, price, photo_url, in_stock } */
  async getById(id) {
    const response = await api.get(`/products/${id}`);
    return response.data.data;
  },

  /** POST /products -> create new product (Staff/Owner) */
  async create(data) {
    const response = await api.post('/products', data);
    return response.data.data;
  },

  /** PUT /products/:id -> update product (Staff/Owner) */
  async update(id, data) {
    const response = await api.put(`/products/${id}`, data);
    return response.data.data;
  },
};

export default productApi;
