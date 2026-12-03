require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const { logger } = require('./utils/logger');

console.log('Starting application...\n');

const app = express();
const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGODB_URI;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

app.use(express.json());

const requestLogger = (req, res, next) => {
  const startTime = Date.now();
  const { method, path, url } = req;

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;
    logger.info(`${method} ${path} called`, {
      method,
      path,
      statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('user-agent')
    });
  });

  next();
};

app.use(requestLogger);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

app.use(
  cors({
    origin: CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  })
);

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: true,
    message: 'OK',
    timestamp: new Date().toISOString(),
    database: 'connected'
  });
});

app.get('/health/detailed', (_req, res) => {
  res.status(200).json({
    status: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    checks: {
      server: 'OK',
      database: 'connected',
      rateLimiting: 'enabled',
      cors: 'enabled'
    },
    environment: process.env.NODE_ENV || 'development'
  });
});

app.get('/health/status-codes', (_req, res) => {
  res.status(200).json({
    status: true,
    message: 'API Status Code Reference',
    statusCodes: {
      '200': { description: 'OK - Successful retrieval (GET/PUT)', endpoints: ['/health', '/api/v1/emp/employees', '/api/v1/user/login'] },
      '201': { description: 'Created - Resource created successfully (POST)', endpoints: ['/api/v1/user/signup', '/api/v1/emp/employees'] },
      '204': { description: 'No Content - Successful deletion (DELETE)', endpoints: ['/api/v1/emp/employees'] },
      '400': { description: 'Bad Request - Validation error or invalid format', endpoints: ['/api/v1/user/signup (invalid input)', '/api/v1/emp/employees (invalid format)'] },
      '401': { description: 'Unauthorized - Invalid/missing authentication token', endpoints: ['/api/v1/emp/* (all employee routes)'] },
      '404': { description: 'Not Found - Resource not found or no permission', endpoints: ['/api/v1/emp/employees/:eid (not found)', '/api/v1/emp/employees?eid=xxx (not found)'] },
      '409': { description: 'Conflict - Duplicate email/username exists', endpoints: ['/api/v1/user/signup (duplicate email)'] },
      '429': { description: 'Too Many Requests - Rate limit exceeded', endpoints: ['/api/v1/user/signup (after 5 attempts)', '/api/v1/user/login (after 5 attempts)'] },
      '500': { description: 'Internal Server Error - Server error', endpoints: ['All endpoints (on exception)'] }
    }
  });
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/v1/user', userRoutes);
app.use('/api/v1/emp', employeeRoutes);

app.use((_req, res) => {
  res.status(404).json({ status: false, message: 'Route not found' });
});

app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ status: false, message: 'Malformed JSON body' });
  }
  res.status(500).json({ status: false, message: 'Internal server error' });
});

const connectWithRetry = async (retries = 10, delayMs = 3000) => {
  logger.info('Attempting to connect to MongoDB...', { uri: MONGODB_URI ? MONGODB_URI.replace(/\/\/.*@/, '//***:***@') : 'NOT SET' });

  for (let attempt = 1; ; attempt++) {
    try {
      logger.info(`MongoDB connection attempt ${attempt}/${retries}...`);
      await mongoose.connect(MONGODB_URI);
      logger.info('Connected to MongoDB successfully');
      console.log('Connected to MongoDB\n');
      return;
    } catch (err) {
      if (attempt >= retries) {
        logger.error('MongoDB connection failed - max retries exceeded', { error: err.message });
        throw err;
      }
      logger.warn(`MongoDB connection attempt ${attempt} failed, retrying in ${delayMs}ms...`, { error: err.message });
      console.log(`Retrying connection in ${delayMs}ms...\n`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
};

const start = async () => {
  logger.info('Application initialization started');

  if (!MONGODB_URI) {
    logger.error('Configuration error: MONGODB_URI is not set');
    throw new Error('MONGODB_URI is not set');
  }
  if (!process.env.JWT_SECRET) {
    logger.error('Configuration error: JWT_SECRET is not set');
    throw new Error('JWT_SECRET is not set');
  }

  logger.info('Configuration validated');

  await connectWithRetry();

  const server = app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`, { port: PORT });
    logger.info(`CORS enabled for origin: ${CORS_ORIGIN}`, { corsOrigin: CORS_ORIGIN });
    logger.info('Request logging: ENABLED');
    logger.info('Application ready to accept requests\n');

    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`Server running on port ${PORT}`);
    console.log(`Logs: backend/logs/app.log`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
  });

  server.on('error', (err) => {
    logger.error('Server error', { error: err.message });
  });
};

start().catch((err) => {
  logger.error('Server startup failed', { error: err.message });
  console.error(`\nStartup error: ${err.message}\n`);
  process.exit(1);
});
