/**
 * Shopping cart resource (customer only).
 * Used by CustomerLayout for the header cart badge and by later phases.
 */

import api from './client';

export const cartApi = {
  /** GET /cart -> { items, item_count, total_amount } */
  async getCart() {
    const response = await api.get('/cart');
    return response.data.data;
  },

  /** POST /cart -> created/updated cart row */
  async addItem({ product_id, quantity, swap = false }) {
    const response = await api.post('/cart', { product_id, quantity, swap });
    return response.data.data;
  },

  /** PUT /cart/:itemId -> updated cart row */
  async updateItem(itemId, payload) {
    const response = await api.put(`/cart/${itemId}`, payload);
    return response.data.data;
  },

  /** DELETE /cart/:itemId */
  async removeItem(itemId) {
    const response = await api.delete(`/cart/${itemId}`);
    return response.data;
  },
};

export default cartApi;
