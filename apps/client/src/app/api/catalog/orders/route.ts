import { NextRequest, NextResponse } from 'next/server';
import { query } from '../../../../db/pool';

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { status: 503, error: 'Demo orders are unavailable. Checkout is not enabled.' },
      { status: 503 }
    );
  }

  const contentLength = Number(req.headers.get('content-length') || 0);
  if (contentLength > 32_768) {
    return NextResponse.json({ status: 413, error: 'Request too large' }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ status: 400, error: 'Invalid JSON body' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ status: 400, error: 'Invalid order payload' }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  if (!Array.isArray(payload.items) || payload.items.length < 1 || payload.items.length > 50 ||
      payload.items.some((item) => !item || typeof item !== 'object' || Array.isArray(item) ||
        Object.values(item as Record<string, unknown>).some((value) =>
          typeof value === 'string' ? value.length > 500 :
          typeof value === 'number' ? !Number.isFinite(value) :
          value !== null && typeof value !== 'boolean' && typeof value !== 'object'
        ))) {
    return NextResponse.json({ status: 400, error: 'Invalid order items' }, { status: 400 });
  }
  if (payload.email != null && (typeof payload.email !== 'string' || payload.email.length > 254)) {
    return NextResponse.json({ status: 400, error: 'Invalid email' }, { status: 400 });
  }
  const orderNo = typeof payload.orderNo === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(payload.orderNo)
    ? payload.orderNo
    : `KHT-${Math.floor(100000 + Math.random() * 900000)}`;
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : null;
  const total = payload.total;
  if (!Number.isSafeInteger(total) || Number(total) < 0 || Number(total) > 100_000_000) {
    return NextResponse.json({ status: 400, error: 'Invalid total' }, { status: 400 });
  }
  try {
    const result = await query(
      `INSERT INTO demo_orders (order_no, email, items_json, total_price)
       VALUES ($1, $2, $3::jsonb, $4)
       ON CONFLICT (order_no) DO NOTHING
       RETURNING order_no`,
      [orderNo, email, JSON.stringify(payload.items), total]
    );
    if (result.rowCount !== 1) {
      return NextResponse.json({ status: 409, error: 'Order could not be created' }, { status: 409 });
    }
  } catch {
    return NextResponse.json({ status: 503, error: 'Order storage unavailable' }, { status: 503 });
  }

  return NextResponse.json(
    { status: 201, data: { no: orderNo, total, createdAt: new Date().toISOString() } },
    { status: 201 }
  );
}
