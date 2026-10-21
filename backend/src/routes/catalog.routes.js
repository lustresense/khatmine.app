import { Router } from 'express';
import { query } from '../db/pool.js';
import { INITIAL_PRODUCTS } from '../db/seed.js';

const router = Router();

/**
 * GET /api/catalog
 * Public endpoint returning the 8 curated store products.
 * Automatically falls back to INITIAL_PRODUCTS if DB is not yet seeded/online.
 */
router.get('/', async (_req, res) => {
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
      return res.status(200).json({ status: 200, data: { count: items.length, items } });
    }
  } catch (err) {
    console.warn('[Catalog] DB query fallback to static seed:', err.message);
  }

  return res.status(200).json({
    status: 200,
    data: {
      count: INITIAL_PRODUCTS.length,
      items: INITIAL_PRODUCTS,
    },
  });
});

/**
 * POST /api/catalog/orders
 * Records a demo order in PostgreSQL (or returns simulated confirmation if DB offline).
 */
router.post('/orders', async (req, res) => {
  const orderNo = req.body?.orderNo || `KHT-${Math.floor(100000 + Math.random() * 900000)}`;
  const email = req.body?.email ? String(req.body.email).trim().toLowerCase() : null;
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  const total = Math.max(0, parseInt(req.body?.total, 10) || 0);

  try {
    await query(
      `INSERT INTO demo_orders (order_no, email, items_json, total_price)
       VALUES ($1, $2, $3::jsonb, $4)
       ON CONFLICT (order_no) DO NOTHING`,
      [orderNo, email, JSON.stringify(items), total]
    );
  } catch (err) {
    console.warn('[Orders] Non-fatal DB error saving demo order:', err.message);
  }

  return res.status(201).json({
    status: 201,
    data: {
      no: orderNo,
      total,
      createdAt: new Date().toISOString(),
    },
  });
});

export default router;
