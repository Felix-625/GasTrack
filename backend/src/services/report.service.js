/**
 * Sales Reporting Service (Owner only).
 * Aggregates daily and monthly sales revenue across swap sales and delivered orders.
 * Returns 0.00 and empty arrays when no sales are found (never throws an error).
 */
const db = require('../config/db');

/**
 * Generate sales report with daily and monthly totals.
 * @param {Object} filters
 * @param {string|undefined} filters.from - Optional start date (YYYY-MM-DD)
 * @param {string|undefined} filters.to - Optional end date (YYYY-MM-DD)
 */
const getSalesReport = async ({ from, to }) => {
  const params = [from || null, to || null];

  // 1. Daily Totals Query
  const dailyQuery = `
    WITH combined_sales AS (
      SELECT 
        DATE(created_at) AS sale_date,
        'swap' AS type,
        total
      FROM swap_sales
      WHERE ($1::DATE IS NULL OR DATE(created_at) >= $1::DATE)
        AND ($2::DATE IS NULL OR DATE(created_at) <= $2::DATE)

      UNION ALL

      SELECT 
        DATE(delivered_at) AS sale_date,
        'order' AS type,
        total
      FROM orders
      WHERE status = 'delivered'
        AND delivered_at IS NOT NULL
        AND ($1::DATE IS NULL OR DATE(delivered_at) >= $1::DATE)
        AND ($2::DATE IS NULL OR DATE(delivered_at) <= $2::DATE)
    )
    SELECT 
      sale_date::TEXT AS date,
      COALESCE(SUM(CASE WHEN type = 'swap' THEN total ELSE 0 END), 0)::NUMERIC(10, 2) AS swap_sales_total,
      COUNT(CASE WHEN type = 'swap' THEN 1 END)::INT AS swap_sales_count,
      COALESCE(SUM(CASE WHEN type = 'order' THEN total ELSE 0 END), 0)::NUMERIC(10, 2) AS orders_total,
      COUNT(CASE WHEN type = 'order' THEN 1 END)::INT AS orders_count,
      COALESCE(SUM(total), 0)::NUMERIC(10, 2) AS total_sales
    FROM combined_sales
    GROUP BY sale_date
    ORDER BY sale_date DESC
  `;

  // 2. Monthly Totals Query
  const monthlyQuery = `
    WITH combined_sales AS (
      SELECT 
        TO_CHAR(created_at, 'YYYY-MM') AS sale_month,
        'swap' AS type,
        total
      FROM swap_sales
      WHERE ($1::DATE IS NULL OR DATE(created_at) >= $1::DATE)
        AND ($2::DATE IS NULL OR DATE(created_at) <= $2::DATE)

      UNION ALL

      SELECT 
        TO_CHAR(delivered_at, 'YYYY-MM') AS sale_month,
        'order' AS type,
        total
      FROM orders
      WHERE status = 'delivered'
        AND delivered_at IS NOT NULL
        AND ($1::DATE IS NULL OR DATE(delivered_at) >= $1::DATE)
        AND ($2::DATE IS NULL OR DATE(delivered_at) <= $2::DATE)
    )
    SELECT 
      sale_month AS month,
      COALESCE(SUM(CASE WHEN type = 'swap' THEN total ELSE 0 END), 0)::NUMERIC(10, 2) AS swap_sales_total,
      COUNT(CASE WHEN type = 'swap' THEN 1 END)::INT AS swap_sales_count,
      COALESCE(SUM(CASE WHEN type = 'order' THEN total ELSE 0 END), 0)::NUMERIC(10, 2) AS orders_total,
      COUNT(CASE WHEN type = 'order' THEN 1 END)::INT AS orders_count,
      COALESCE(SUM(total), 0)::NUMERIC(10, 2) AS total_sales
    FROM combined_sales
    GROUP BY sale_month
    ORDER BY sale_month DESC
  `;

  // 3. Overall Summary Query
  const summaryQuery = `
    WITH combined_sales AS (
      SELECT 
        total,
        'swap' AS type
      FROM swap_sales
      WHERE ($1::DATE IS NULL OR DATE(created_at) >= $1::DATE)
        AND ($2::DATE IS NULL OR DATE(created_at) <= $2::DATE)

      UNION ALL

      SELECT 
        total,
        'order' AS type
      FROM orders
      WHERE status = 'delivered'
        AND delivered_at IS NOT NULL
        AND ($1::DATE IS NULL OR DATE(delivered_at) >= $1::DATE)
        AND ($2::DATE IS NULL OR DATE(delivered_at) <= $2::DATE)
    )
    SELECT 
      COALESCE(SUM(CASE WHEN type = 'swap' THEN total ELSE 0 END), 0)::NUMERIC(10, 2) AS total_swap_revenue,
      COALESCE(SUM(CASE WHEN type = 'order' THEN total ELSE 0 END), 0)::NUMERIC(10, 2) AS total_orders_revenue,
      COALESCE(SUM(total), 0)::NUMERIC(10, 2) AS total_revenue,
      COUNT(*)::INT AS total_transactions
    FROM combined_sales
  `;

  const [dailyRes, monthlyRes, summaryRes] = await Promise.all([
    db.query(dailyQuery, params),
    db.query(monthlyQuery, params),
    db.query(summaryQuery, params),
  ]);

  const summary = summaryRes.rows[0] || {
    total_swap_revenue: '0.00',
    total_orders_revenue: '0.00',
    total_revenue: '0.00',
    total_transactions: 0,
  };

  return {
    summary: {
      total_revenue: parseFloat(summary.total_revenue || 0),
      total_swap_revenue: parseFloat(summary.total_swap_revenue || 0),
      total_orders_revenue: parseFloat(summary.total_orders_revenue || 0),
      total_transactions: summary.total_transactions,
      from_date: from || null,
      to_date: to || null,
    },
    daily_totals: dailyRes.rows.map((r) => ({
      date: r.date,
      swap_sales_total: parseFloat(r.swap_sales_total),
      swap_sales_count: r.swap_sales_count,
      orders_total: parseFloat(r.orders_total),
      orders_count: r.orders_count,
      total_sales: parseFloat(r.total_sales),
    })),
    monthly_totals: monthlyRes.rows.map((r) => ({
      month: r.month,
      swap_sales_total: parseFloat(r.swap_sales_total),
      swap_sales_count: r.swap_sales_count,
      orders_total: parseFloat(r.orders_total),
      orders_count: r.orders_count,
      total_sales: parseFloat(r.total_sales),
    })),
  };
};

module.exports = {
  getSalesReport,
};
