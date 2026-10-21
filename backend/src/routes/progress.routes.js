import { Router } from 'express';
import { query, withTransaction } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = Router();
const limitRead = createRateLimiter('read');
const limitWrite = createRateLimiter('write');

export async function getProgressByEmail(email) {
  const res = await query(
    `SELECT email, last_sync, current_page, checklist_json, streak_days, last_read_date, cart_json
     FROM users_progress
     WHERE email = $1`,
    [email]
  );
  if (res.rows.length === 0) return null;
  const r = res.rows[0];
  return {
    email: r.email,
    lastSync: r.last_sync ? new Date(r.last_sync).toISOString() : null,
    currentPage: Number(r.current_page) || 0,
    checklist: r.checklist_json || {},
    streakDays: Number(r.streak_days) || 0,
    lastReadDate: r.last_read_date || '',
    cart: r.cart_json || {},
  };
}

export async function upsertProgressByEmail(email, uid, progressData) {
  if (
    progressData.checklist !== undefined &&
    (typeof progressData.checklist !== 'object' ||
      progressData.checklist === null ||
      Array.isArray(progressData.checklist))
  ) {
    throw new Error('checklist must be a plain JSON object');
  }

  const currentPage = Math.min(Math.max(parseInt(progressData.currentPage, 10) || 0, 0), 5000);
  const checklist = progressData.checklist || {};
  const streakDays = Math.max(parseInt(progressData.streakDays, 10) || 0, 0);
  const lastReadDate = String(progressData.lastReadDate || '').slice(0, 32);
  const cart =
    progressData.cart && typeof progressData.cart === 'object' && !Array.isArray(progressData.cart)
      ? progressData.cart
      : {};

  return withTransaction(async (client) => {
    // Ensure parent row in users_profile exists so FK constraint is satisfied
    await client.query(
      `INSERT INTO users_profile (email, uid)
       VALUES ($1, $2)
       ON CONFLICT (email) DO NOTHING`,
      [email, uid || null]
    );

    const res = await client.query(
      `INSERT INTO users_progress (
        email, last_sync, current_page, checklist_json, streak_days, last_read_date, cart_json
      ) VALUES ($1, NOW(), $2, $3::jsonb, $4, $5, $6::jsonb)
      ON CONFLICT (email) DO UPDATE SET
        last_sync = NOW(),
        current_page = EXCLUDED.current_page,
        checklist_json = EXCLUDED.checklist_json,
        streak_days = EXCLUDED.streak_days,
        last_read_date = EXCLUDED.last_read_date,
        cart_json = COALESCE(EXCLUDED.cart_json, users_progress.cart_json)
      RETURNING *`,
      [
        email,
        currentPage,
        JSON.stringify(checklist),
        streakDays,
        lastReadDate,
        JSON.stringify(cart),
      ]
    );

    await client.query(
      'INSERT INTO rate_limit_log (email, action, details) VALUES ($1, $2, $3)',
      [email, 'syncProgress', `Synced checklist (${Object.keys(checklist).length} keys)`]
    );

    const row = res.rows[0];
    return {
      currentPage: Number(row.current_page),
      checklist: row.checklist_json || {},
      streakDays: Number(row.streak_days),
      lastReadDate: row.last_read_date || '',
      cart: row.cart_json || {},
      lastSync: new Date(row.last_sync).toISOString(),
    };
  });
}

router.get('/', requireAuth, limitRead, async (req, res) => {
  try {
    const progress = await getProgressByEmail(req.user.email);
    if (!progress) {
      return res.status(404).json({ status: 404, data: { exists: false, progress: null } });
    }
    return res.status(200).json({ status: 200, data: { exists: true, progress } });
  } catch (err) {
    return res.status(500).json({ status: 500, error: err.message });
  }
});

router.put('/', requireAuth, limitWrite, async (req, res) => {
  try {
    const payload = req.body?.progressData || req.body || {};
    const progress = await upsertProgressByEmail(req.user.email, req.user.uid, payload);
    return res.status(200).json({ status: 200, data: progress });
  } catch (err) {
    return res.status(400).json({ status: 400, error: err.message });
  }
});

router.post('/', requireAuth, limitWrite, async (req, res) => {
  try {
    const payload = req.body?.progressData || req.body || {};
    const progress = await upsertProgressByEmail(req.user.email, req.user.uid, payload);
    return res.status(200).json({ status: 200, data: progress });
  } catch (err) {
    return res.status(400).json({ status: 400, error: err.message });
  }
});

export default router;
