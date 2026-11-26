/**
 * Orders resource for the customer app.
 *
 * POST /orders accepts either:
 *   - { delivery_address }                     -> orders every item in the cart
 *   - { delivery_address, items: [...] }       -> explicit items (used by Buy again)
 * The backend always derives prices and totals; never send them.
 */

import api from './client';

export const orderApi = {
  /** GET /orders/mine -> [order with items[]] (Customer) */
  async getMine() {
    const response = await api.get('/orders/mine');
    return response.data.data;
  },

  /** GET /orders/assigned -> [order with items[]] (Rider) */
  async getAssigned() {
    const response = await api.get('/orders/assigned');
    return response.data.data;
  },

  /** GET /orders -> [orders] (Staff/Owner) */
  async getAll(params = {}) {
    const response = await api.get('/orders', { params });
    return response.data.data;
  },

  /**
   * POST /orders
   * @returns {{ order: object, items: Array }}
   */
  async create(payload) {
    const response = await api.post('/orders', payload);
    return response.data.data;
  },

  /** PUT /orders/:id/confirm (Staff/Owner) */
  async confirm(id, deliveryFee) {
    const response = await api.put(`/orders/${id}/confirm`, {
      delivery_fee: deliveryFee !== undefined ? Number(deliveryFee) : undefined,
    });
    return response.data.data;
  },

  /** PUT /orders/:id/assign (Staff/Owner) */
  async assignRider(id, riderId) {
    const response = await api.put(`/orders/${id}/assign`, { rider_id: Number(riderId) });
    return response.data.data;
  },

  /** PUT /orders/:id/status (Rider: out_for_delivery, delivered; Staff/Owner: cancelled) */
  async updateStatus(id, status) {
    const response = await api.put(`/orders/${id}/status`, { status });
    return response.data.data;
  },
};

export default orderApi;
