require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const { logger } = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

app.use(express.json());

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
  res.status(200).json({ status: true, message: 'OK' });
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
  for (let attempt = 1; ; attempt++) {
    try {
      await mongoose.connect(MONGODB_URI);
      logger.info('Connected to MongoDB');
      return;
    } catch (err) {
      if (attempt >= retries) throw err;
      logger.warn(`MongoDB connection attempt ${attempt} failed, retrying in ${delayMs}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
};

const start = async () => {
  if (!MONGODB_URI) throw new Error('MONGODB_URI is not set');
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');

  await connectWithRetry();
  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
    logger.info(`CORS enabled for origin: ${CORS_ORIGIN}`);
  });
};

start().catch((err) => {
  logger.error('Server startup failed', { error: err.message });
  process.exit(1);
});
