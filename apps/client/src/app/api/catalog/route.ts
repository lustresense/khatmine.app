import { NextResponse } from 'next/server';
import { query } from '../../../db/pool';
import { PRODUCTS } from '../../../shared/data/products';

export async function GET() {
  try {
    const result = await query(
      `SELECT id, category, art_type, color, price, badge_id, badge_en, name, desc_id, desc_en, affiliate_url
       FROM store_catalog
       WHERE is_active = TRUE
       ORDER BY sort_order ASC, id ASC`
    );

    if (result.rows.length > 0) {
      const items = result.rows.map((row) => ({
        id: row.id,
        cat: row.category,
        type: row.art_type,
        color: row.color || undefined,
        price: Number(row.price),
        badge:
          row.badge_id && row.badge_en
            ? { id: row.badge_id, en: row.badge_en }
            : undefined,
        n: row.name,
        d: {
          id: row.desc_id,
          en: row.desc_en,
        },
        affiliateUrl: row.affiliate_url || undefined,
      }));
      return NextResponse.json({ status: 200, data: { count: items.length, items } });
    }
  } catch {
    // Fallback to static PRODUCTS seed
  }

  return NextResponse.json({
    status: 200,
    data: { count: PRODUCTS.length, items: PRODUCTS },
  });
}
