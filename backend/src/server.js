/**
 * Server entry point.
 * Starts the HTTP server and sets up graceful shutdown handlers.
 */
const app = require('./app');
const env = require('./config/env');
const { pool } = require('./config/db');

const server = app.listen(env.port, () => {
  console.log('====================================================');
  console.log(` GasTrack Backend Server running`);
  console.log(` Environment : ${env.nodeEnv}`);
  console.log(` Listening on: http://localhost:${env.port}`);
  console.log(` Health check: http://localhost:${env.port}/api/health`);
  console.log('====================================================');
});

// Graceful shutdown handling
const handleShutdown = async (signal) => {
  console.log(`\n[Server] Received ${signal}. Starting graceful shutdown...`);

  server.close(async () => {
    console.log('[Server] HTTP server closed.');
    try {
      await pool.end();
      console.log('[DB] PostgreSQL pool closed.');
      process.exit(0);
    } catch (err) {
      console.error('[DB] Error during pool drain:', err.message);
      process.exit(1);
    }
  });

  // Force shutdown after 10 seconds timeout
  setTimeout(() => {
    console.error('[Server] Could not close connections in time, forcefully shutting down.');
    process.exit(1);
  }, 10000);
};

process.on('SIGINT', () => handleShutdown('SIGINT'));
process.on('SIGTERM', () => handleShutdown('SIGTERM'));
