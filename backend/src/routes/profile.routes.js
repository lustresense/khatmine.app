import { Router } from 'express';
import { query } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = Router();
const limitRead = createRateLimiter('read');
const limitWrite = createRateLimiter('write');

export async function getProfileByEmail(email) {
  const res = await query(
    `SELECT email, uid, display_name, kitab_name, total_pages, current_page,
            target_mode, target_days, start_date, end_date, profile_type,
            custom_slots, plan_result, created_at, updated_at
     FROM users_profile
     WHERE email = $1`,
    [email]
  );
  if (res.rows.length === 0) return null;
  const r = res.rows[0];
  return {
    email: r.email,
    uid: r.uid,
    displayName: r.display_name,
    fullName: r.kitab_name || r.display_name,
    kitabName: r.kitab_name,
    totalPages: Number(r.total_pages),
    currentPage: Number(r.current_page),
    targetMode: r.target_mode,
    targetDays: r.target_days,
    startDate: r.start_date ? new Date(r.start_date).toISOString() : null,
    endDate: r.end_date ? new Date(r.end_date).toISOString() : null,
    profileType: r.profile_type,
    customSlots: r.custom_slots || [],
    planResult: r.plan_result || null,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export async function upsertProfileByEmail(email, uid, payload) {
  const displayName = String(payload.displayName ?? payload.name ?? '').slice(0, 100);
  const kitabName = String(payload.kitabName ?? payload.fullName ?? "Al-Qur'an").slice(0, 120);
  const totalPages = Math.min(Math.max(parseInt(payload.totalPages, 10) || 604, 1), 5000);
  const currentPage = Math.min(Math.max(parseInt(payload.currentPage, 10) || 0, 0), totalPages);
  const targetMode = payload.targetMode === 'range' ? 'range' : 'days';
  const targetDays = payload.targetDays ? Math.max(parseInt(payload.targetDays, 10) || 30, 1) : null;
  const startDate = payload.startDate ? new Date(payload.startDate).toISOString() : null;
  const endDate = payload.endDate ? new Date(payload.endDate).toISOString() : null;
  const profileType = String(payload.profileType || payload.profile || 'santri').slice(0, 32);
  const customSlots = Array.isArray(payload.customSlots) ? payload.customSlots : [];
  const planResult = payload.planResult || payload.result || null;

  const res = await query(
    `INSERT INTO users_profile (
      email, uid, display_name, kitab_name, total_pages, current_page,
      target_mode, target_days, start_date, end_date, profile_type,
      custom_slots, plan_result, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13::jsonb, NOW())
    ON CONFLICT (email) DO UPDATE SET
      uid = COALESCE(EXCLUDED.uid, users_profile.uid),
      display_name = CASE WHEN EXCLUDED.display_name <> '' THEN EXCLUDED.display_name ELSE users_profile.display_name END,
      kitab_name = EXCLUDED.kitab_name,
      total_pages = EXCLUDED.total_pages,
      current_page = EXCLUDED.current_page,
      target_mode = EXCLUDED.target_mode,
      target_days = EXCLUDED.target_days,
      start_date = EXCLUDED.start_date,
      end_date = EXCLUDED.end_date,
      profile_type = EXCLUDED.profile_type,
      custom_slots = EXCLUDED.custom_slots,
      plan_result = COALESCE(EXCLUDED.plan_result, users_profile.plan_result),
      updated_at = NOW()
    RETURNING *`,
    [
      email,
      uid || null,
      displayName,
      kitabName,
      totalPages,
      currentPage,
      targetMode,
      targetDays,
      startDate,
      endDate,
      profileType,
      JSON.stringify(customSlots),
      planResult ? JSON.stringify(planResult) : null,
    ]
  );

  await query(
    'INSERT INTO rate_limit_log (email, action, details) VALUES ($1, $2, $3)',
    [email, 'saveProfile', `Updated profile (${kitabName}, ${totalPages} pages)`]
  ).catch(() => {});

  return res.rows[0];
}

router.get('/', requireAuth, limitRead, async (req, res) => {
  try {
    const profile = await getProfileByEmail(req.user.email);
    if (!profile) {
      return res.status(404).json({ status: 404, data: { exists: false, profile: null } });
    }
    return res.status(200).json({ status: 200, data: { exists: true, profile } });
  } catch (err) {
    return res.status(500).json({ status: 500, error: err.message });
  }
});

router.put('/', requireAuth, limitWrite, async (req, res) => {
  try {
    const payload = req.body?.profileData || req.body || {};
    await upsertProfileByEmail(req.user.email, req.user.uid, payload);
    const profile = await getProfileByEmail(req.user.email);
    return res.status(200).json({ status: 200, data: { profile } });
  } catch (err) {
    return res.status(500).json({ status: 500, error: err.message });
  }
});

router.post('/', requireAuth, limitWrite, async (req, res) => {
  try {
    const payload = req.body?.profileData || req.body || {};
    await upsertProfileByEmail(req.user.email, req.user.uid, payload);
    const profile = await getProfileByEmail(req.user.email);
    return res.status(200).json({ status: 200, data: { profile } });
  } catch (err) {
    return res.status(500).json({ status: 500, error: err.message });
  }
});

router.delete('/', requireAuth, limitWrite, async (req, res) => {
  try {
    await query('DELETE FROM users_profile WHERE email = $1', [req.user.email]);
    return res.status(200).json({ status: 200, data: { deleted: true } });
  } catch (err) {
    return res.status(500).json({ status: 500, error: err.message });
  }
});

export default router;
