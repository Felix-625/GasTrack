/**
 * Environment configuration loader.
 * Loads variables from .env using dotenv and provides safe fallback defaults.
 */
require('dotenv').config();

const env = {
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    database: process.env.DB_NAME || 'gastrack',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'super_secret_jwt_key_gastrack_2026_change_me',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || 'es2vxv1s',
    apiKey: process.env.CLOUDINARY_API_KEY || '298376797636623',
    apiSecret: process.env.CLOUDINARY_API_SECRET || 'fyfT1I5kzeOdDcQyLKw902xIldY',
  },
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

module.exports = env;
