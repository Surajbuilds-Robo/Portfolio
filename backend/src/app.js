const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');

const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const blogRoutes = require('./routes/blogRoutes');
const messageRoutes = require('./routes/messageRoutes');

const app = express();

/**
 * Configure trusted reverse proxy hops without blindly trusting all proxies.
 * Set TRUST_PROXY=1 behind a single reverse proxy (e.g., Nginx, Render, Heroku),
 * or leave unset / 0 when running directly without a proxy.
 */
const configureTrustProxy = (expressApp) => {
  const raw = process.env.TRUST_PROXY;
  if (!raw || raw === 'false' || raw === '0') {
    expressApp.set('trust proxy', false);
    return;
  }
  if (/^\d+$/.test(raw.trim())) {
    expressApp.set('trust proxy', Number(raw.trim()));
    return;
  }
  if (raw.trim().toLowerCase() === 'true') {
    // Refuse blanket 'true' to prevent X-Forwarded-For spoofing; default to 1 hop
    expressApp.set('trust proxy', 1);
    return;
  }
  expressApp.set('trust proxy', raw.trim());
};

configureTrustProxy(app);

const allowedOrigin = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');

app.use(helmet());

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);

app.use(express.json({ limit: '256kb' }));
app.use(express.urlencoded({ extended: true, limit: '256kb' }));
app.use(cookieParser());

/**
 * Health check endpoint reporting API and database readiness without leaking credentials.
 */
app.get('/api/health', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  const statusCode = isDbConnected ? 200 : 503;

  res.status(statusCode).json({
    success: isDbConnected,
    message: isDbConnected ? 'Suraj.dev API is running' : 'Suraj.dev API is degraded',
    status: isDbConnected ? 'ok' : 'degraded',
    database: isDbConnected ? 'connected' : 'disconnected',
    uptime: Math.floor(process.uptime()),
  });
});

/**
 * Authentication routes.
 */
app.use('/api/auth', authRoutes);

/**
 * Project management routes.
 */
app.use('/api/projects', projectRoutes);

/**
 * Blog management routes.
 */
app.use('/api/blogs', blogRoutes);

/**
 * Contact message routes.
 */
app.use('/api/messages', messageRoutes);

/**
 * 404 handler for unmatched API routes.
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

/**
 * Centralized error-handling middleware.
 */
app.use((err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Internal Server Error';

  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload';
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request payload is too large';
  }

  console.error(`[Error] ${statusCode} - ${message}`);
  if (process.env.NODE_ENV === 'development' && err.stack) {
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

module.exports = app;
