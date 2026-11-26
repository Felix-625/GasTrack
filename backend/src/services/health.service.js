/**
 * Health check service.
 * Handles database connectivity testing and system uptime reporting.
 */
const db = require('../config/db');

const checkHealth = async () => {
  const startTime = Date.now();
  let dbStatus = 'disconnected';
  let dbLatencyMs = null;

  try {
    // Plain parameterized SQL query to verify PostgreSQL connection
    const result = await db.query('SELECT 1 AS alive');
    if (result && result.rows.length > 0) {
      dbStatus = 'connected';
      dbLatencyMs = Date.now() - startTime;
    }
  } catch (error) {
    dbStatus = 'disconnected';
    return {
      status: 'degraded',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database: dbStatus,
      databaseError: error.message,
    };
  }

  return {
    status: 'ok',
    uptime: Number(process.uptime().toFixed(2)),
    timestamp: new Date().toISOString(),
    database: dbStatus,
    latencyMs: dbLatencyMs,
  };
};

module.exports = {
  checkHealth,
};
