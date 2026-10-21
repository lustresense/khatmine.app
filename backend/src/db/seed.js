import { fileURLToPath } from 'node:url';
import { pool, withTransaction } from './pool.js';

const __filename = fileURLToPath(import.meta.url);

/**
 * Exact 8 products from claude/app-dashboard.html
 */
export const INITIAL_PRODUCTS = [
  {
    id: 'p1',
    cat: 'mushaf',
    type: 'book',
    color: '#2F5A3B',
    price: 85000,
    badge: { id: 'Terlaris', en: 'Best seller' },
    n: 'Mushaf Madinah Standar',
    d: {
      id: 'Cetakan standar Madinah, kertas ringan, huruf besar yang nyaman dibaca.',
      en: 'Madinah-standard print, light paper, large comfortable letters.',
    },
    sortOrder: 1,
  },
  {
    id: 'p2',
    cat: 'mushaf',
    type: 'tajwid',
    color: '#8A3B3B',
    price: 120000,
    badge: null,
    n: 'Mushaf Tajwid Warna A5',
    d: {
      id: 'Kode warna tajwid untuk membantu bacaan, cocok buat yang lagi belajar.',
      en: 'Color-coded tajwid to guide your recitation, great for learners.',
    },
    sortOrder: 2,
  },
  {
    id: 'p3',
    cat: 'mushaf',
    type: 'book',
    color: '#A3472A',
    price: 95000,
    badge: { id: 'Baru', en: 'New' },
    n: 'Mushaf Hafalan Pojok',
    d: {
      id: "Tiap halaman diakhiri ayat penuh, memudahkan muraja'ah dan hafalan.",
      en: 'Every page ends on a full verse, easier for review and memorizing.',
    },
    sortOrder: 3,
  },
  {
    id: 'p4',
    cat: 'mushaf',
    type: 'pocket',
    color: '#6B4A2C',
    price: 65000,
    badge: null,
    n: 'Mushaf Saku Pocket',
    d: {
      id: 'Ukuran saku, muat di tas kecil buat baca di sela perjalanan.',
      en: 'Pocket size, fits a small bag for reading on the go.',
    },
    sortOrder: 4,
  },
  {
    id: 'p5',
    cat: 'tafsir',
    type: 'set',
    color: '#1F4E5F',
    price: 165000,
    badge: null,
    n: "Al-Qur'an Terjemah Per Kata",
    d: {
      id: 'Terjemah di bawah tiap kata, membantu paham makna sambil membaca.',
      en: 'Word-by-word translation, helping you grasp meaning as you read.',
    },
    sortOrder: 5,
  },
  {
    id: 'p6',
    cat: 'tafsir',
    type: 'thick',
    color: '#3A2F5E',
    price: 210000,
    badge: null,
    n: "Al-Qur'an Tafsir Ringkas",
    d: {
      id: 'Dilengkapi tafsir ringkas per ayat dengan hardcover yang tebal.',
      en: 'Includes concise tafsir per verse in a sturdy hardcover.',
    },
    sortOrder: 6,
  },
  {
    id: 'p7',
    cat: 'acc',
    type: 'rehal',
    color: null,
    price: 55000,
    badge: null,
    n: 'Rehal Kayu Lipat',
    d: {
      id: 'Penyangga mushaf dari kayu, bisa dilipat dan dibawa ke mana saja.',
      en: 'Foldable wooden mushaf stand you can take anywhere.',
    },
    sortOrder: 7,
  },
  {
    id: 'p8',
    cat: 'acc',
    type: 'bookmark',
    color: null,
    price: 25000,
    badge: null,
    n: 'Pembatas Halaman Set 3',
    d: {
      id: 'Tiga pembatas berwarna untuk menandai halaman terakhirmu.',
      en: 'Three colored bookmarks to mark your last page.',
    },
    sortOrder: 8,
  },
];

export async function seedCatalog() {
  await withTransaction(async (client) => {
    for (const item of INITIAL_PRODUCTS) {
      await client.query(
        `INSERT INTO store_catalog (
          id, category, art_type, color, price, badge_id, badge_en, name, desc_id, desc_en, is_active, sort_order
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, TRUE, $11)
        ON CONFLICT (id) DO UPDATE SET
          category = EXCLUDED.category,
          art_type = EXCLUDED.art_type,
          color = EXCLUDED.color,
          price = EXCLUDED.price,
          badge_id = EXCLUDED.badge_id,
          badge_en = EXCLUDED.badge_en,
          name = EXCLUDED.name,
          desc_id = EXCLUDED.desc_id,
          desc_en = EXCLUDED.desc_en,
          is_active = TRUE,
          sort_order = EXCLUDED.sort_order`,
        [
          item.id,
          item.cat,
          item.type,
          item.color,
          item.price,
          item.badge ? item.badge.id : null,
          item.badge ? item.badge.en : null,
          item.n,
          item.d.id,
          item.d.en,
          item.sortOrder,
        ]
      );
    }
  });
  console.log(`[Seed] Seeded ${INITIAL_PRODUCTS.length} products into store_catalog.`);
}

if (process.argv[1] === __filename) {
  seedCatalog()
    .then(() => pool.end())
    .catch((err) => {
      console.error('[Seed] Failed:', err.message);
      process.exitCode = 1;
    });
}
