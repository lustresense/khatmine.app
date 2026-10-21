import type { GregorianDateParts, HijriDate, Language } from '../types';

export const HIJRI_MONTHS: readonly string[] = [
  'Muharram',
  'Safar',
  "Rabi'ul Awwal",
  "Rabi'ul Akhir",
  'Jumadil Awwal',
  'Jumadil Akhir',
  'Rajab',
  "Sya'ban",
  'Ramadhan',
  'Syawal',
  "Dzulqa'dah",
  'Dzulhijjah',
];

const KHGT_TABLE: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
  [1446, 1, 2024, 7, 7, 29],
  [1446, 2, 2024, 8, 5, 30],
  [1446, 3, 2024, 9, 4, 30],
  [1446, 4, 2024, 10, 4, 30],
  [1446, 5, 2024, 11, 3, 29],
  [1446, 6, 2024, 12, 2, 30],
  [1446, 7, 2025, 1, 1, 30],
  [1446, 8, 2025, 1, 31, 29],
  [1446, 9, 2025, 3, 1, 29],
  [1446, 10, 2025, 3, 30, 30],
  [1446, 11, 2025, 4, 29, 29],
  [1446, 12, 2025, 5, 28, 29],
  [1447, 1, 2025, 6, 26, 30],
  [1447, 2, 2025, 7, 26, 29],
  [1447, 3, 2025, 8, 24, 30],
  [1447, 4, 2025, 9, 23, 30],
  [1447, 5, 2025, 10, 23, 30],
  [1447, 6, 2025, 11, 22, 29],
  [1447, 7, 2025, 12, 21, 30],
  [1447, 8, 2026, 1, 20, 29],
  [1447, 9, 2026, 2, 18, 30],
  [1447, 10, 2026, 3, 20, 29],
  [1447, 11, 2026, 4, 18, 30],
  [1447, 12, 2026, 5, 18, 29],
  [1448, 1, 2026, 6, 16, 29],
];

function epochDay(y: number, m: number, d: number): number {
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

const KHGT_EPOCHS = KHGT_TABLE.map((r) => ({
  hy: r[0],
  hm: r[1],
  ep: epochDay(r[2], r[3], r[4]),
  days: r[5],
}));

function gToJD(y: number, m: number, d: number): number {
  return (
    367 * y -
    Math.floor((7 * (y + Math.floor((m + 9) / 12))) / 4) -
    Math.floor((3 * (Math.floor((y + (m - 9) / 7) / 100) + 1)) / 4) +
    Math.floor((275 * m) / 9) +
    d +
    1721028.5
  );
}

function jdToG(jd: number): GregorianDateParts {
  const z = Math.floor(jd + 0.5);
  const a = Math.floor((z - 1867216.25) / 36524.25);
  const A = z + 1 + a - Math.floor(a / 4);
  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);
  const day = B - D - Math.floor(30.6001 * E);
  const month = E < 14 ? E - 1 : E - 13;
  const year = month > 2 ? C - 4716 : C - 4715;
  return { year, month, day };
}

function tabG2H(y: number, m: number, d: number): HijriDate {
  const jd = Math.floor(gToJD(y, m, d) + 0.5);
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const mh = Math.floor((24 * l) / 709);
  const dh = l - Math.floor((709 * mh) / 24);
  const yh = 30 * n + j - 30;
  return { year: yh, month: mh, day: dh };
}

function tabH2G(yh: number, mh: number, dh: number): GregorianDateParts {
  const jd =
    Math.floor((11 * yh + 3) / 30) +
    354 * yh +
    30 * mh -
    Math.floor((mh - 1) / 2) +
    dh +
    1948440 -
    385;
  return jdToG(jd + 0.5);
}

export function gToH(y: number, m: number, d: number): HijriDate {
  const tg = epochDay(y, m, d);
  for (let i = KHGT_EPOCHS.length - 1; i >= 0; i--) {
    const e = KHGT_EPOCHS[i];
    if (tg >= e.ep && tg < e.ep + e.days) {
      return { year: e.hy, month: e.hm, day: tg - e.ep + 1 };
    }
  }
  return tabG2H(y, m, d);
}

export function hToG(yh: number, mh: number, dh: number): GregorianDateParts {
  for (let i = 0; i < KHGT_EPOCHS.length; i++) {
    const e = KHGT_EPOCHS[i];
    if (e.hy === yh && e.hm === mh) {
      const dt = new Date((e.ep + dh - 1) * 86400000);
      return {
        year: dt.getUTCFullYear(),
        month: dt.getUTCMonth() + 1,
        day: dt.getUTCDate(),
      };
    }
  }
  return tabH2G(yh, mh, dh);
}

export function hDays(y: number, m: number): number {
  for (let i = 0; i < KHGT_EPOCHS.length; i++) {
    if (KHGT_EPOCHS[i].hy === y && KHGT_EPOCHS[i].hm === m) {
      return KHGT_EPOCHS[i].days;
    }
  }
  const a = hToG(y, m, 1);
  const b = hToG(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1);
  return Math.round(
    (Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / 86400000
  );
}

export function sameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

/**
 * Returns current Hijri year & month for the Ramadan strip in landing page
 * Matches hijriNow() in claude/khatmine-landing-revharis.html
 */
export function hijriNow(): { y: number; m: number } | null {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      year: 'numeric',
      month: 'numeric',
    }).formatToParts(new Date());
    let y = 0;
    let m = 0;
    parts.forEach((p) => {
      if (p.type === 'year') y = parseInt(p.value, 10);
      if (p.type === 'month') m = parseInt(p.value, 10);
    });
    if (y > 1300 && y < 1700 && m >= 1) {
      return { y, m };
    }
  } catch {
    // Fallback to gToH
  }
  const now = new Date();
  const h = gToH(now.getFullYear(), now.getMonth() + 1, now.getDate());
  return { y: h.year, m: h.month };
}

export function getDayHeaders(lang: Language): string[] {
  return lang === 'en'
    ? ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
    : ['Ah', 'Se', 'Se', 'Ra', 'Ka', 'Ju', 'Sa'];
}

export function getGregorianMonths(lang: Language): string[] {
  return lang === 'en'
    ? [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ]
    : [
        'Januari',
        'Februari',
        'Maret',
        'April',
        'Mei',
        'Juni',
        'Juli',
        'Agustus',
        'September',
        'Oktober',
        'November',
        'Desember',
      ];
}

export function getLocaleCode(lang: Language): string {
  return lang === 'en' ? 'en-GB' : 'id-ID';
}

export function formatCurrencyRp(n: number): string {
  return 'Rp ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function getGreetingKey(): 'gM' | 'gS' | 'gA' | 'gN' {
  const h = new Date().getHours();
  return h < 11 ? 'gM' : h < 15 ? 'gS' : h < 19 ? 'gA' : 'gN';
}
