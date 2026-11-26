/**
 * Database connection pool using the "pg" library.
 * 
 * Connection pooling maintains a set of reusable database connections.
 * Parameterized queries (using $1, $2 placeholders) ensure SQL injection prevention.
 */
const { Pool } = require('pg');
const env = require('./env');

const pool = new Pool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.database,
  user: env.db.user,
  password: env.db.password,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 5000, // Return an error after 5 seconds if connection cannot be established
});

// Event listeners for database connection lifecycle
pool.on('connect', () => {
  // Useful for debugging in development if needed
});

pool.on('error', (err) => {
  console.error('[DB] Unexpected error on idle database client:', err.message);
});

/**
 * Execute a single parameterized SQL query.
 * @param {string} text - The SQL query text with $1, $2 placeholders
 * @param {Array} params - The array of parameter values
 * @returns {Promise<import('pg').QueryResult>}
 */
const query = (text, params) => pool.query(text, params);

/**
 * Acquire a dedicated client from the pool (essential for transactions).
 * Remember to call client.release() in a finally block!
 * @returns {Promise<import('pg').PoolClient>}
 */
const getClient = () => pool.connect();

module.exports = {
  pool,
  query,
  getClient,
};
