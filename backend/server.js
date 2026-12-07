require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const { ensureDefaultCategories, seedSampleData } = require('./seed');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const pickupRoutes = require('./routes/pickupRoutes');
const recyclerRoutes = require('./routes/recyclerRoutes');
const adminRoutes = require('./routes/adminRoutes');
const statsRoutes = require('./routes/statsRoutes');

const createApp = () => {
  const app = express();

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim());

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
          return callback(null, true);
        }
        return callback(new Error('CORS policy restriction'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'GreenLoop API', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/pickups', pickupRoutes);
  app.use('/api/recyclers', recyclerRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/categories', (req, res, next) => {
    req.url = '/categories';
    adminRoutes(req, res, next);
  });
  app.use('/api/stats', statsRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

const app = createApp();

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  (async () => {
    try {
      await connectDB();
      await ensureDefaultCategories();
      if (process.env.USE_MEMORY_DB === 'true') {
        await seedSampleData();
      }
      app.listen(PORT, () => {
        console.log(`GreenLoop API server running on http://localhost:${PORT}`);
      });
    } catch (error) {
      console.error('Failed to start server:', error);
      process.exit(1);
    }
  })();
}

module.exports = { app, createApp };
