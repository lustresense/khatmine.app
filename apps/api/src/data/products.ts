import type { ProductItem } from '../types';

export const PRODUCTS: readonly ProductItem[] = [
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
  },
  {
    id: 'p2',
    cat: 'mushaf',
    type: 'tajwid',
    color: '#8A3B3B',
    price: 120000,
    n: 'Mushaf Tajwid Warna A5',
    d: {
      id: 'Kode warna tajwid untuk membantu bacaan, cocok buat yang lagi belajar.',
      en: 'Color-coded tajwid to guide your recitation, great for learners.',
    },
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
  },
  {
    id: 'p4',
    cat: 'mushaf',
    type: 'pocket',
    color: '#6B4A2C',
    price: 65000,
    n: 'Mushaf Saku Pocket',
    d: {
      id: 'Ukuran saku, muat di tas kecil buat baca di sela perjalanan.',
      en: 'Pocket size, fits a small bag for reading on the go.',
    },
  },
  {
    id: 'p5',
    cat: 'tafsir',
    type: 'set',
    color: '#1F4E5F',
    price: 165000,
    n: "Al-Qur'an Terjemah Per Kata",
    d: {
      id: 'Terjemah di bawah tiap kata, membantu paham makna sambil membaca.',
      en: 'Word-by-word translation, helping you grasp meaning as you read.',
    },
  },
  {
    id: 'p6',
    cat: 'tafsir',
    type: 'thick',
    color: '#3A2F5E',
    price: 210000,
    n: "Al-Qur'an Tafsir Ringkas",
    d: {
      id: 'Dilengkapi tafsir ringkas per ayat dengan hardcover yang tebal.',
      en: 'Includes concise tafsir per verse in a sturdy hardcover.',
    },
  },
  {
    id: 'p7',
    cat: 'acc',
    type: 'rehal',
    price: 55000,
    n: 'Rehal Kayu Lipat',
    d: {
      id: 'Penyangga mushaf dari kayu, bisa dilipat dan dibawa ke mana saja.',
      en: 'Foldable wooden mushaf stand you can take anywhere.',
    },
  },
  {
    id: 'p8',
    cat: 'acc',
    type: 'bookmark',
    price: 25000,
    n: 'Pembatas Halaman Set 3',
    d: {
      id: 'Tiga pembatas berwarna untuk menandai halaman terakhirmu.',
      en: 'Three colored bookmarks to mark your last page.',
    },
  },
];

export function getProductById(id: string): ProductItem | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
