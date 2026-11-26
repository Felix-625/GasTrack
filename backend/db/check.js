/**
 * GasTrack Database Status & Row Inspector
 * Run with: npm run db:check
 */
const { pool } = require('../src/config/db');

async function checkDatabase() {
  console.log('\n========================================');
  console.log('       GasTrack Database Inspector       ');
  console.log('========================================\n');

  try {
    const tables = [
      'users',
      'customers',
      'products',
      'inventory',
      'supplier_deliveries',
      'swap_sales',
      'orders',
      'order_items',
      'cart_items',
    ];

    console.log('Table Record Counts:');
    console.log('----------------------------------------');
    for (const table of tables) {
      try {
        const res = await pool.query(`SELECT COUNT(*)::int AS count FROM "${table}"`);
        const count = res.rows[0].count;
        console.log(`  • ${table.padEnd(22)} : ${count} record(s)`);
      } catch (err) {
        console.log(`  • ${table.padEnd(22)} : [Table not found or error: ${err.message}]`);
      }
    }

    console.log('\nRecent 3 Orders in System:');
    console.log('----------------------------------------');
    const ordersRes = await pool.query(
      `SELECT o.id, c.full_name AS customer, o.status, o.total, o.created_at
       FROM orders o
       LEFT JOIN customers c ON o.customer_id = c.id
       ORDER BY o.created_at DESC LIMIT 3`
    );
    if (ordersRes.rows.length === 0) {
      console.log('  (No orders placed yet)');
    } else {
      ordersRes.rows.forEach((o) => {
        console.log(
          `  Order #${o.id} | ${o.customer || 'Walk-in'} | Status: ${o.status.toUpperCase()} | Total: PHP ${o.total}`
        );
      });
    }

    console.log('\nCurrent Cylinder Inventory:');
    console.log('----------------------------------------');
    const invRes = await pool.query(
      `SELECT p.brand, p.size, i.full_qty, i.empty_qty, p.min_stock
       FROM products p
       LEFT JOIN inventory i ON p.id = i.product_id
       ORDER BY p.id ASC`
    );
    invRes.rows.forEach((p) => {
      console.log(
        `  ${p.brand} ${p.size.padEnd(6)} | Full: ${String(p.full_qty).padStart(2)} | Empty: ${String(p.empty_qty).padStart(2)} | Min Stock: ${p.min_stock}`
      );
    });

    console.log('\n========================================\n');
  } catch (err) {
    console.error('Database connection error:', err.message);
  } finally {
    await pool.end();
  }
}

checkDatabase();
