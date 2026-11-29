/**
 * Database Migration Runner.
 * 
 * 1. Verifies that the target database exists (creates it if needed).
 * 2. Connects to the database and creates the "schema_migrations" tracking table.
 * 3. Reads all .sql migration files in /db/migrations in alphanumeric order.
 * 4. Executes pending migrations inside individual transactions.
 * 
 * Run with: npm run migrate
 */
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const env = require('../src/config/env');
const { getClient, pool } = require('../src/config/db');

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

/**
 * Ensures the target PostgreSQL database exists before attempting migrations.
 */
async function ensureDatabaseExists() {
  if (process.env.DATABASE_URL) {
    // Managed cloud databases (Neon, Supabase, etc.) already exist
    return;
  }
  const targetDb = env.db.database;

  // Use the standard PostgreSQL maintenance database 'postgres' to check if targetDb exists
  const maintenanceClient = new Client({
    host: env.db.host,
    port: env.db.port,
    database: 'postgres',
    user: env.db.user,
    password: env.db.password,
  });

  try {
    await maintenanceClient.connect();
    const checkRes = await maintenanceClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [targetDb]
    );

    if (checkRes.rowCount === 0) {
      console.log(`[Migrate] Database "${targetDb}" does not exist. Creating it now...`);
      // Only allow safe alphanumeric database names
      if (/^[a-zA-Z0-9_]+$/.test(targetDb)) {
        await maintenanceClient.query(`CREATE DATABASE "${targetDb}"`);
        console.log(`[Migrate] Database "${targetDb}" created successfully.`);
      } else {
        console.warn(`[Migrate] Database name "${targetDb}" has special characters; skipping auto-creation.`);
      }
    } else {
      console.log(`[Migrate] Database "${targetDb}" already exists.`);
    }
  } catch (err) {
    // If connecting to maintenance db fails (e.g., credentials or access restriction), log note and continue
    console.warn(`[Migrate] Note: Could not auto-verify database creation (${err.message}). Attempting direct connection...`);
  } finally {
    try {
      await maintenanceClient.end();
    } catch (_) {}
  }
}

async function runMigrations() {
  console.log('====================================================');
  console.log(' GasTrack Database Migration Runner');
  console.log('====================================================');

  // Step 0: Ensure target database exists
  await ensureDatabaseExists();

  let client;
  try {
    client = await getClient();
    console.log(`[Migrate] Connected to database "${env.db.database}".`);

    // Step 1: Ensure the tracking table exists
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        executed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Step 2: Fetch already executed migrations
    const { rows: executedRows } = await client.query(
      'SELECT filename FROM schema_migrations ORDER BY id ASC'
    );
    const executedSet = new Set(executedRows.map((r) => r.filename));

    // Step 3: Read and sort migration files
    const files = fs
      .readdirSync(MIGRATIONS_DIR)
      .filter((file) => file.endsWith('.sql'))
      .sort();

    const pending = files.filter((f) => !executedSet.has(f));

    if (pending.length === 0) {
      console.log('[Migrate] Database schema is already up to date. No pending migrations.');
      return;
    }

    console.log(`[Migrate] Found ${pending.length} pending migration(s):`);
    pending.forEach((f) => console.log(`  -> ${f}`));

    // Step 4: Execute each pending migration inside its own transaction
    for (const file of pending) {
      const filePath = path.join(MIGRATIONS_DIR, file);
      const sql = fs.readFileSync(filePath, 'utf-8');

      console.log(`\n[Migrate] Executing ${file}...`);
      await client.query('BEGIN');

      try {
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file]);
        await client.query('COMMIT');
        console.log(`[Migrate] Successfully applied ${file}`);
      } catch (err) {
        await client.query('ROLLBACK');
        console.error(`[Migrate] FAILED to execute ${file}:`, err.message);
        throw err;
      }
    }

    console.log('\n====================================================');
    console.log(' All migrations applied successfully!');
    console.log('====================================================');
  } catch (error) {
    console.error('\n[Migrate] Migration failed:', error.message);
    process.exit(1);
  } finally {
    if (client) {
      client.release();
    }
    await pool.end();
  }
}

runMigrations();
