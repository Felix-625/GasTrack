/**
 * Database Seed Script.
 * Populates initial test accounts, products, and inventory.
 * 
 * Run with: npm run seed
 */
const bcrypt = require('bcryptjs');
const { getClient, pool } = require('../src/config/db');
const seedData = require('./seeds/seedData');

const SALT_ROUNDS = 10;

async function seedDatabase() {
  console.log('====================================================');
  console.log(' GasTrack Database Seeder');
  console.log('====================================================');

  let client;
  try {
    client = await getClient();
    console.log('[Seed] Connected to PostgreSQL database.');

    await client.query('BEGIN');

    // 1. Clean existing records in dependency order
    console.log('[Seed] Cleaning existing data...');
    await client.query(`
      TRUNCATE TABLE 
        cart_items, 
        order_items, 
        orders, 
        swap_sales, 
        supplier_deliveries, 
        inventory, 
        products, 
        customers, 
        users 
      RESTART IDENTITY CASCADE;
    `);

    // 2. Insert Users and linked Customers
    console.log('[Seed] Inserting users and customer records...');
    const insertedUsers = [];

    for (const u of seedData.users) {
      const passwordHash = await bcrypt.hash(u.plainPassword, SALT_ROUNDS);
      const userRes = await client.query(
        `INSERT INTO users (username, password_hash, role, full_name, is_active)
         VALUES ($1, $2, $3, $4, true)
         RETURNING id, username, role, full_name`,
        [u.username, passwordHash, u.role, u.fullName]
      );
      const user = userRes.rows[0];
      insertedUsers.push({ ...user, plainPassword: u.plainPassword });

      // If user is a customer, create their linked customer row
      if (u.customerDetails) {
        await client.query(
          `INSERT INTO customers (user_id, full_name, contact_number, address)
           VALUES ($1, $2, $3, $4)`,
          [user.id, u.fullName, u.customerDetails.contactNumber, u.customerDetails.address]
        );
      }
    }

    // 3. Insert walk-in customer (no user account)
    console.log('[Seed] Inserting walk-in customer...');
    await client.query(
      `INSERT INTO customers (user_id, full_name, contact_number, address)
       VALUES (NULL, $1, $2, $3)`,
      [
        seedData.walkInCustomer.fullName,
        seedData.walkInCustomer.contactNumber,
        seedData.walkInCustomer.address,
      ]
    );

    // 4. Insert Products and starting Inventory
    console.log('[Seed] Inserting products and inventory...');
    for (const p of seedData.products) {
      const prodRes = await client.query(
        `INSERT INTO products (brand, size, price, deposit_price, min_stock, is_listed)
         VALUES ($1, $2, $3, $4, $5, true)
         RETURNING id, brand, size`,
        [p.brand, p.size, p.price, p.depositPrice || 0, p.minStock]
      );
      const product = prodRes.rows[0];

      await client.query(
        `INSERT INTO inventory (product_id, full_qty, empty_qty)
         VALUES ($1, $2, $3)`,
        [product.id, p.fullQty, p.emptyQty]
      );
    }

    await client.query('COMMIT');

    console.log('\n====================================================');
    console.log(' SEED COMPLETED SUCCESSFULLY!');
    console.log('====================================================');
    console.log('\n[Development Test Accounts]');
    console.log('----------------------------------------------------');
    insertedUsers.forEach((u) => {
      console.log(`Role     : ${u.role.toUpperCase()}`);
      console.log(`Name     : ${u.full_name}`);
      console.log(`Username : ${u.username}`);
      console.log(`Password : ${u.plainPassword}`);
      console.log('----------------------------------------------------');
    });

    console.log('\n[Initial Products & Stock Levels]');
    console.log('----------------------------------------------------');
    seedData.products.forEach((p) => {
      console.log(`${p.brand} (${p.size}) - Price: ₱${p.price.toFixed(2)} | Full: ${p.fullQty} | Empty: ${p.emptyQty} | Min: ${p.minStock} [${p.note}]`);
    });
    console.log('----------------------------------------------------\n');
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK');
    }
    console.error('\n[Seed] Seeding failed:', error.message);
    process.exit(1);
  } finally {
    if (client) {
      client.release();
    }
    await pool.end();
  }
}

seedDatabase();
