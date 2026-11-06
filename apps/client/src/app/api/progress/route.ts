import { NextRequest, NextResponse } from 'next/server';
import { verifyRequestAuth } from '../../../db/auth';
import { query, withTransaction } from '../../../db/pool';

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

async function getProgress(email: string) {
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

export async function GET(req: NextRequest) {
  let user;
  try {
    user = await verifyRequestAuth(req);
  } catch (err) {
    const status = authFailureStatus(err);
    return NextResponse.json({ status, error: status === 401 ? 'Unauthorized' : 'Progress service unavailable' }, { status });
  }
  try {
    const progress = await getProgress(user.email);
    if (!progress) {
      return NextResponse.json({ status: 404, data: { exists: false, progress: null } }, { status: 404 });
    }
    return NextResponse.json({ status: 200, data: { exists: true, progress } });
  } catch {
    return NextResponse.json({ status: 503, error: 'Progress service unavailable' }, { status: 503 });
  }
}

export async function PUT(req: NextRequest) {
  const length = Number(req.headers.get('content-length') || 0);
  if (length > 65_536) return NextResponse.json({ status: 413, error: 'Request too large' }, { status: 413 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ status: 400, error: 'Invalid progress payload' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ status: 400, error: 'Invalid progress payload' }, { status: 400 });
  }
  const root = body as Record<string, unknown>;
  let user;
  try {
    user = await verifyRequestAuth(req, root);
  } catch (err) {
    const status = authFailureStatus(err);
    return NextResponse.json({ status, error: status === 401 ? 'Unauthorized' : 'Progress service unavailable' }, { status });
  }
  const raw = root.progressData ?? root;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return NextResponse.json({ status: 400, error: 'Invalid progress payload' }, { status: 400 });
  }
  const progressData = raw as Record<string, unknown>;
  const page = progressData.currentPage ?? 0;
  const streak = progressData.streakDays ?? 0;
  if (!Number.isInteger(Number(page)) || Number(page) < 0 || Number(page) > 5000 ||
      !Number.isInteger(Number(streak)) || Number(streak) < 0 || Number(streak) > 100000 ||
      (progressData.checklist != null && (typeof progressData.checklist !== 'object' || Array.isArray(progressData.checklist))) ||
      (progressData.cart != null && (typeof progressData.cart !== 'object' || Array.isArray(progressData.cart))) ||
      (progressData.lastReadDate != null && (typeof progressData.lastReadDate !== 'string' || progressData.lastReadDate.length > 32))) {
    return NextResponse.json({ status: 400, error: 'Invalid progress fields' }, { status: 400 });
  }

  const currentPage = Number(page);
  const checklist = progressData.checklist ?? {};
  const streakDays = Number(streak);
  const lastReadDate = String(progressData.lastReadDate || '');
  const cart = progressData.cart ?? {};
  try {
    const saved = await withTransaction(async (client) => {
      await client.query(
        `INSERT INTO users_profile (email, uid) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING`,
        [user.email, user.uid || null]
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
        [user.email, currentPage, JSON.stringify(checklist), streakDays, lastReadDate, JSON.stringify(cart)]
      );
      return res.rows[0];
    });
    return NextResponse.json({
      status: 200,
      data: {
        currentPage: Number(saved.current_page),
        checklist: saved.checklist_json || {},
        streakDays: Number(saved.streak_days),
        lastReadDate: saved.last_read_date || '',
        cart: saved.cart_json || {},
        lastSync: new Date(saved.last_sync).toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ status: 503, error: 'Progress service unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  return PUT(req);
}
