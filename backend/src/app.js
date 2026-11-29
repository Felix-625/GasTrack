/**
 * Express application configuration and middleware pipeline.
 */
const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');

const env = require('./config/env');
const apiRoutes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();

// Trust reverse proxy headers from cloud platforms like Render
app.set('trust proxy', 1);

// 1. Security HTTP Headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allows uploaded product images to be fetched by frontend
}));

// 2. Cross-Origin Resource Sharing (CORS)
const allowedOrigins = env.corsOrigin === '*' 
  ? '*' 
  : env.corsOrigin.split(',').map((origin) => origin.trim());

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser tools (e.g. Postman, curl) with no origin header
    if (!origin) return callback(null, true);
    if (
      env.corsOrigin === '*' ||
      allowedOrigins.includes(origin) ||
      origin.startsWith('http://localhost:') ||
      origin.startsWith('http://127.0.0.1:')
    ) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 3. HTTP Request Logging (using morgan)
if (env.nodeEnv !== 'test') {
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
}

// 4. Request Body Parsers
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// 5. Static File Serving for Uploaded Product Photos (/uploads -> /uploads folder)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 6. Mount Central API Routes (/api)
app.use('/api', apiRoutes);

// Root route providing service info
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'online',
    service: 'GasTrack LPG Store API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      products: '/api/products',
    },
  });
});

// 7. 404 Route Handler for undefined routes
app.use(notFound);

// 8. Central Error Handler Middleware
app.use(errorHandler);

module.exports = app;
