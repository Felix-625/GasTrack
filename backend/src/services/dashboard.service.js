/**
 * Dashboard Service (Staff & Owner).
 * Aggregates live store metrics: today's sales, pending orders, low stock items, and completed deliveries.
 */
const db = require('../config/db');

const getDashboardSummary = async () => {
  // 1. Calculate today's swap sales
  const swapRes = await db.query(
    `SELECT COALESCE(SUM(total), 0) AS amount, COUNT(id) AS count 
     FROM swap_sales 
     WHERE DATE(created_at) = CURRENT_DATE`
  );
  const swapSalesToday = parseFloat(swapRes.rows[0].amount);
  const swapCountToday = parseInt(swapRes.rows[0].count, 10);

  // 2. Calculate today's delivered orders
  const ordersRes = await db.query(
    `SELECT COALESCE(SUM(total), 0) AS amount, COUNT(id) AS count 
     FROM orders 
     WHERE status = 'delivered' AND DATE(delivered_at) = CURRENT_DATE`
  );
  const ordersDeliveredToday = parseFloat(ordersRes.rows[0].amount);
  const deliveredCountToday = parseInt(ordersRes.rows[0].count, 10);

  // Combined today's sales
  const todaySales = parseFloat((swapSalesToday + ordersDeliveredToday).toFixed(2));

  // 3. Count pending orders awaiting confirmation
  const pendingRes = await db.query(
    "SELECT COUNT(id) AS count FROM orders WHERE status = 'pending'"
  );
  const pendingOrdersCount = parseInt(pendingRes.rows[0].count, 10);

  // 4. Fetch products currently below minimum stock threshold
  const lowStockRes = await db.query(
    `SELECT 
      p.id, 
      p.brand, 
      p.size, 
      p.price, 
      p.photo_url, 
      p.min_stock, 
      COALESCE(i.full_qty, 0) AS full_qty, 
      COALESCE(i.empty_qty, 0) AS empty_qty,
      (p.min_stock - COALESCE(i.full_qty, 0)) AS deficit
     FROM products p
     JOIN inventory i ON p.id = i.product_id
     WHERE COALESCE(i.full_qty, 0) < p.min_stock
     ORDER BY deficit DESC`
  );

  return {
    today_sales: todaySales,
    pending_orders_count: pendingOrdersCount,
    delivered_today: deliveredCountToday,
    low_stock_items: lowStockRes.rows,
    breakdown: {
      swap_sales_amount: swapSalesToday,
      swap_sales_count: swapCountToday,
      delivered_orders_amount: ordersDeliveredToday,
      delivered_orders_count: deliveredCountToday,
    },
  };
};

module.exports = {
  getDashboardSummary,
};
