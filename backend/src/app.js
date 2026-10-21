import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import healthRouter from './routes/health.routes.js';
import catalogRouter from './routes/catalog.routes.js';
import profileRouter from './routes/profile.routes.js';
import progressRouter from './routes/progress.routes.js';
import syncRouter from './routes/sync.routes.js';

export const app = express();

app.use(
  cors({
    origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(','),
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// Mount modular API routes
app.use('/api/health', healthRouter);
app.use('/api/catalog', catalogRouter);
app.use('/api/profile', profileRouter);
app.use('/api/progress', progressRouter);
app.use('/api/sync', syncRouter);

// 404 handler for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    status: 404,
    error: `Endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  console.error('[Backend Error]:', err);
  res.status(err.status || 500).json({
    status: err.status || 500,
    error: err.message || 'Internal server error',
  });
});

export default app;
