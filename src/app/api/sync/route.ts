import { NextRequest, NextResponse } from 'next/server';
import { verifyRequestAuth } from '../../../db/auth';
import { query, withTransaction } from '../../../db/pool';
import { PRODUCTS } from '../../../shared/data/products';

export async function POST(req: NextRequest) {
  const length = Number(req.headers.get('content-length') || 0);
  if (length > 65_536) return NextResponse.json({ status: 413, error: 'Request too large' }, { status: 413 });
  try {
    const body: unknown = await req.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ status: 400, error: 'Invalid sync payload' }, { status: 400 });
    }
    const payload = body as Record<string, unknown>;
    if (payload.action === 'getCatalog') {
      return NextResponse.json({ status: 200, data: { count: PRODUCTS.length, items: PRODUCTS } });
    }
    for (const key of ['profileData', 'progressData']) {
      if (payload[key] != null && (typeof payload[key] !== 'object' || Array.isArray(payload[key]))) {
        return NextResponse.json({ status: 400, error: 'Invalid sync payload' }, { status: 400 });
      }
    }
    if (payload.profileData == null && payload.progressData == null) {
      return NextResponse.json({ status: 400, error: 'No sync data supplied' }, { status: 400 });
    }
    const user = await verifyRequestAuth(req, payload);
    const profileData = payload.profileData as Record<string, unknown> | undefined;
    const progressData = payload.progressData as Record<string, unknown> | undefined;
    for (const data of [profileData, progressData]) {
      if (!data) continue;
      for (const field of ['currentPage', 'totalPages', 'targetDays', 'streakDays']) {
        const value = data[field];
        if (value != null && (!Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > 100000)) {
          return NextResponse.json({ status: 400, error: 'Invalid sync fields' }, { status: 400 });
        }
      }
      if ((data.checklist != null && (typeof data.checklist !== 'object' || Array.isArray(data.checklist))) ||
          (data.cart != null && (typeof data.cart !== 'object' || Array.isArray(data.cart))) ||
          (data.customSlots != null && (!Array.isArray(data.customSlots) || data.customSlots.length > 100)) ||
          (data.lastReadDate != null && (typeof data.lastReadDate !== 'string' || data.lastReadDate.length > 32))) {
        return NextResponse.json({ status: 400, error: 'Invalid sync fields' }, { status: 400 });
      }
    }
    if (profileData) {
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
          user.email,
          user.uid || null,
          String(profileData.displayName || '').slice(0, 100),
          String(profileData.kitabName || "Al-Qur'an").slice(0, 120),
          Number(profileData.totalPages) || 604,
          Number(profileData.currentPage) || 0,
          profileData.targetMode === 'range' ? 'range' : 'days',
          profileData.targetDays ? Number(profileData.targetDays) : null,
          profileData.startDate ? new Date(String(profileData.startDate)).toISOString() : null,
          profileData.endDate ? new Date(String(profileData.endDate)).toISOString() : null,
          String(profileData.profileType || 'santri').slice(0, 32),
          JSON.stringify(profileData.customSlots || []),
          profileData.planResult ? JSON.stringify(profileData.planResult) : null,
        ]
      );
    }

    if (progressData) {
      await withTransaction(async (client) => {
        await client.query(
          `INSERT INTO users_profile (email, uid) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING`,
          [user.email, user.uid || null]
        );
        await client.query(
          `INSERT INTO users_progress (
            email, last_sync, current_page, checklist_json, streak_days, last_read_date, cart_json
          ) VALUES ($1, NOW(), $2, $3::jsonb, $4, $5, $6::jsonb)
          ON CONFLICT (email) DO UPDATE SET
            last_sync = NOW(),
            current_page = EXCLUDED.current_page,
            checklist_json = EXCLUDED.checklist_json,
            streak_days = EXCLUDED.streak_days,
            last_read_date = EXCLUDED.last_read_date,
            cart_json = COALESCE(EXCLUDED.cart_json, users_progress.cart_json)`,
          [
            user.email,
            Number(progressData.currentPage) || 0,
            JSON.stringify(progressData.checklist || {}),
            Number(progressData.streakDays) || 0,
            String(progressData.lastReadDate || '').slice(0, 32),
            JSON.stringify(progressData.cart || {}),
          ]
        );
      });
    }

    return NextResponse.json({ status: 200, data: { synced: true } });
  } catch {
    return NextResponse.json(
      { status: 503, error: 'Sync service unavailable' },
      { status: 503 }
    );
  }
}
