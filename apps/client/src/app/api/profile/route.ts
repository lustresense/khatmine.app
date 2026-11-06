import { NextRequest, NextResponse } from 'next/server';
import { verifyRequestAuth } from '../../../db/auth';
import { query } from '../../../db/pool';

function authFailureStatus(err: unknown): 401 | 503 {
  if (!(err instanceof Error)) return 503;
  if (err.message === 'Firebase authentication is required in production' ||
      err.message === 'Firebase authentication is not configured') return 503;
  if (err.message === 'Authentication token required' ||
      err.message === 'Invalid or expired Firebase ID token' ||
      err.message === 'Token audience mismatch' ||
      err.message === 'Token issuer mismatch' ||
      err.message === 'Token subject is missing' ||
      err.message === 'Token does not contain a verified email') return 401;
  return 503;
}


async function getProfile(email: string) {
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

async function upsertProfile(email: string, uid: string, payload: Record<string, unknown>) {
  const displayName = String(payload.displayName ?? payload.name ?? '').slice(0, 100);
  const kitabName = String(payload.kitabName ?? payload.fullName ?? "Al-Qur'an").slice(0, 120);
  const totalPages = Math.min(Math.max(parseInt(String(payload.totalPages || 604), 10) || 604, 1), 5000);
  const currentPage = Math.min(Math.max(parseInt(String(payload.currentPage || 0), 10) || 0, 0), totalPages);
  const targetMode = payload.targetMode === 'range' ? 'range' : 'days';
  const targetDays = payload.targetDays ? Math.max(parseInt(String(payload.targetDays), 10) || 30, 1) : null;
  const startDate = payload.startDate ? new Date(String(payload.startDate)).toISOString() : null;
  const endDate = payload.endDate ? new Date(String(payload.endDate)).toISOString() : null;
  const profileType = String(payload.profileType || payload.profile || 'santri').slice(0, 32);
  const customSlots = Array.isArray(payload.customSlots) ? payload.customSlots : [];
  const planResult = payload.planResult || payload.result || null;

  await query(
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
      updated_at = NOW()`,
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
}

export async function GET(req: NextRequest) {
  let user;
  try {
    user = await verifyRequestAuth(req);
  } catch (err) {
    const status = authFailureStatus(err);
    return NextResponse.json({ status, error: status === 401 ? 'Unauthorized' : 'Profile service unavailable' }, { status });
  }

  try {
    const profile = await getProfile(user.email);
    if (!profile) {
      return NextResponse.json({ status: 404, data: { exists: false, profile: null } }, { status: 404 });
    }
    return NextResponse.json({ status: 200, data: { exists: true, profile } });
  } catch {
    return NextResponse.json({ status: 503, error: 'Profile service unavailable' }, { status: 503 });
  }
}


export async function PUT(req: NextRequest) {
  const length = Number(req.headers.get('content-length') || 0);
  if (length > 65_536) return NextResponse.json({ status: 413, error: 'Request too large' }, { status: 413 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ status: 400, error: 'Invalid profile payload' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ status: 400, error: 'Invalid profile payload' }, { status: 400 });
  }
  const record = body as Record<string, unknown>;
  let user;
  try {
    user = await verifyRequestAuth(req, record);
  } catch (err) {
    const status = authFailureStatus(err);
    return NextResponse.json({ status, error: status === 401 ? 'Unauthorized' : 'Profile service unavailable' }, { status });
  }

  const raw = record.profileData ?? record;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return NextResponse.json({ status: 400, error: 'Invalid profile payload' }, { status: 400 });
  }
  const payload = raw as Record<string, unknown>;
  const numericFields = ['totalPages', 'currentPage', 'targetDays'];
  if (numericFields.some((key) => payload[key] != null && (!Number.isInteger(Number(payload[key])) || Number(payload[key]) < 0)) ||
      (payload.totalPages != null && Number(payload.totalPages) > 5000) ||
      (payload.currentPage != null && Number(payload.currentPage) > 5000) ||
      (payload.targetDays != null && Number(payload.targetDays) > 3660) ||
      (payload.customSlots != null && (!Array.isArray(payload.customSlots) || payload.customSlots.length > 100)) ||
      (payload.startDate != null && (typeof payload.startDate !== 'string' || !Number.isFinite(Date.parse(payload.startDate)))) ||
      (payload.endDate != null && (typeof payload.endDate !== 'string' || !Number.isFinite(Date.parse(payload.endDate))))) {
    return NextResponse.json({ status: 400, error: 'Invalid profile fields' }, { status: 400 });
  }
  try {
    await upsertProfile(user.email, user.uid, payload);
    const profile = await getProfile(user.email);
    return NextResponse.json({ status: 200, data: { profile } });
  } catch {
    return NextResponse.json({ status: 503, error: 'Profile service unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  return PUT(req);
}

export async function DELETE(req: NextRequest) {
  let user;
  try {
    user = await verifyRequestAuth(req);
  } catch (err) {
    const status = authFailureStatus(err);
    return NextResponse.json({ status, error: status === 401 ? 'Unauthorized' : 'Profile service unavailable' }, { status });
  }
  try {
    await query('DELETE FROM users_profile WHERE email = $1', [user.email]);
    return NextResponse.json({ status: 200, data: { deleted: true } });
  } catch {
    return NextResponse.json({ status: 503, error: 'Profile service unavailable' }, { status: 503 });
  }
}
