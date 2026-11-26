/**
 * GasTrack Automated Integration Tests (Jest + Supertest).
 * 
 * Verifies core security and business rules:
 * 1. Wrong password rejected (HTTP 401)
 * 2. Customer cannot open a staff route (HTTP 403)
 * 3. Stock cannot go below zero (HTTP 400 rejection)
 * 4. A Delivered order lowers stock and sets delivered_at
 */
const request = require('supertest');
const app = require('../src/app');
const { pool } = require('../src/config/db');

describe('GasTrack Backend API Integration Tests', () => {
  let customerToken;
  let staffToken;
  let riderToken;

  beforeAll(async () => {
    // 1. Obtain Customer Token (juan)
    const custRes = await request(app)
      .post('/api/auth/login')
      .send({ username: 'juan', password: 'juan@customer' });
    customerToken = custRes.body.data?.token;

    // 2. Obtain Staff Token (Liezel)
    const staffRes = await request(app)
      .post('/api/auth/login')
      .send({ username: 'Liezel', password: 'liezel@staff' });
    staffToken = staffRes.body.data?.token;

    // 3. Obtain Rider Token (Carlo)
    const riderRes = await request(app)
      .post('/api/auth/login')
      .send({ username: 'Carlo', password: 'carlo@rider' });
    riderToken = riderRes.body.data?.token;
  });

  afterAll(async () => {
    // Close PostgreSQL connection pool cleanly after all tests finish
    await pool.end();
  });

  // TEST 1: Wrong password rejected
  describe('Authentication Security', () => {
    it('should reject login with wrong password and return HTTP 401', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'juan',
          password: 'IncorrectPassword999!',
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error.code).toBe('UNAUTHORIZED');
      expect(response.body.error.message).toMatch(/invalid username or password/i);
    });
  });

  // TEST 2: Customer cannot open a staff route
  describe('Role Authorization', () => {
    it('should forbid a customer from opening staff inventory route and return HTTP 403', async () => {
      const response = await request(app)
        .get('/api/inventory')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(response.status).toBe(403);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error.code).toBe('FORBIDDEN');
      expect(response.body.error.message).toMatch(/access forbidden/i);
    });

    it('should forbid a customer from accessing customer management records', async () => {
      const response = await request(app)
        .get('/api/customers')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });
  });

  // TEST 3: Stock cannot go below zero
  describe('Inventory Stock Rules', () => {
    it('should reject a swap sale with quantity exceeding available stock (stock cannot go below zero)', async () => {
      // Product 1 available quantity is normally ~20-25; requesting 99999 must fail
      const response = await request(app)
        .post('/api/sales/swaps')
        .set('Authorization', `Bearer ${staffToken}`)
        .send({
          product_id: 1,
          quantity: 99999,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error.code).toBe('BAD_REQUEST');
      expect(response.body.error.message).toMatch(/insufficient stock/i);
    });
  });

  // TEST 4: A Delivered order lowers stock
  describe('Order Delivery & Inventory Update Lifecycle', () => {
    it('should deduct full_qty and increase empty_qty when an order is marked Delivered', async () => {
      // 1. Check baseline inventory of Product 1
      const invBeforeRes = await request(app)
        .get('/api/inventory')
        .set('Authorization', `Bearer ${staffToken}`);
      
      const prod1Before = invBeforeRes.body.data.find((p) => p.product_id === 1);
      expect(prod1Before).toBeDefined();
      const initialFullQty = prod1Before.full_qty;
      const initialEmptyQty = prod1Before.empty_qty;

      // 2. Customer places an order for 1 cylinder with swap = true
      const orderRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          delivery_address: 'Test Automated Delivery Street',
          items: [{ product_id: 1, quantity: 1, swap: true }],
        });

      expect(orderRes.status).toBe(201);
      const orderId = orderRes.body.data.order.id;

      // 3. Verify stock is NOT deducted upon order placement (Business Rule #3)
      const invDuringRes = await request(app)
        .get('/api/inventory')
        .set('Authorization', `Bearer ${staffToken}`);
      const prod1During = invDuringRes.body.data.find((p) => p.product_id === 1);
      expect(prod1During.full_qty).toBe(initialFullQty);

      // 4. Staff confirms the order
      const confirmRes = await request(app)
        .put(`/api/orders/${orderId}/confirm`)
        .set('Authorization', `Bearer ${staffToken}`)
        .send({ delivery_fee: 50.0 });
      expect(confirmRes.status).toBe(200);

      // 5. Staff assigns rider (rider_alex has ID 3)
      const assignRes = await request(app)
        .put(`/api/orders/${orderId}/assign`)
        .set('Authorization', `Bearer ${staffToken}`)
        .send({ rider_id: 3 });
      expect(assignRes.status).toBe(200);

      // 6. Rider sets status to out_for_delivery
      const outRes = await request(app)
        .put(`/api/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${riderToken}`)
        .send({ status: 'out_for_delivery' });
      expect(outRes.status).toBe(200);

      // 7. Rider sets status to delivered
      const deliveredRes = await request(app)
        .put(`/api/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${riderToken}`)
        .send({ status: 'delivered' });
      expect(deliveredRes.status).toBe(200);
      expect(deliveredRes.body.data.status).toBe('delivered');
      expect(deliveredRes.body.data.delivered_at).not.toBeNull();

      // 8. Verify stock is now lowered by 1 full_qty and raised by 1 empty_qty (Business Rule #4)
      const invAfterRes = await request(app)
        .get('/api/inventory')
        .set('Authorization', `Bearer ${staffToken}`);
      const prod1After = invAfterRes.body.data.find((p) => p.product_id === 1);

      expect(prod1After.full_qty).toBe(initialFullQty - 1);
      expect(prod1After.empty_qty).toBe(initialEmptyQty + 1);
    });
  });
});
