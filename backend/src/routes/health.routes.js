import { Router } from 'express';
import { query } from '../db/pool.js';

const router = Router();

router.get('/', async (_req, res) => {
  let dbConnected = false;
  try {
    await query('SELECT 1');
    dbConnected = true;
  } catch {
    dbConnected = false;
  }

  return res.status(200).json({
    status: 'ok',
    service: 'khatmine-backend',
    version: '3.0.0',
    database: dbConnected ? 'connected' : 'offline-fallback',
    timestamp: new Date().toISOString(),
  });
});

export default router;
