// ─── HIJRI CALENDAR ENGINE (KHGT-aligned via lookup table) ───────────────────
// Uses pre-computed month-start dates sourced from KHGT / AlAdhan HJCoSA method
// to guarantee exact sync with khgt.muhammadiyah.or.id dates.
// Falls back to tabular Islamic calendar for years outside the lookup range.

export const HIJRI_MONTHS = ["Muharram","Safar","Rabi'ul Awwal","Rabi'ul Akhir","Jumadil Awwal","Jumadil Akhir","Rajab","Sya'ban","Ramadhan","Syawal","Dzulqa'dah","Dzulhijjah"];
export const MASEHI_MONTHS = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
export const DAYS_SHORT = ["Ah","Se","Se","Ra","Ka","Ju","Sa"];

// ─── KHGT Lookup Table ──────────────────────────────────────────────────────
// Each entry: [year, month, gYear, gMonth, gDay, daysInMonth]
// gYear/gMonth/gDay = Gregorian date of the 1st of that Hijri month
const KHGT_TABLE = [
  // 1446 H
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
  // 1447 H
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
  // 1448 H (first month only, as boundary)
  [1448, 1, 2026, 6, 16, 29],
];

// Convert KHGT table entries to epoch-day (days since 2000-01-01) for fast lookup
function toEpoch(y, m, d) {
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

const KHGT_EPOCHS = KHGT_TABLE.map(([hy, hm, gy, gm, gd, days]) => ({
  hy, hm, epoch: toEpoch(gy, gm, gd), days
}));

// ─── KHGT-based Gregorian → Hijri ──────────────────────────────────────────
function gToH_KHGT(y, m, d) {
  const target = toEpoch(y, m, d);
  // Find the month whose start <= target and start + days > target
  for (let i = KHGT_EPOCHS.length - 1; i >= 0; i--) {
    const entry = KHGT_EPOCHS[i];
    if (target >= entry.epoch && target < entry.epoch + entry.days) {
      return { year: entry.hy, month: entry.hm, day: target - entry.epoch + 1 };
    }
  }
  return null; // not in lookup range
}

// ─── KHGT-based Hijri → Gregorian ──────────────────────────────────────────
function hToG_KHGT(yh, mh, dh) {
  const entry = KHGT_EPOCHS.find(e => e.hy === yh && e.hm === mh);
  if (!entry) return null;
  const epoch = entry.epoch + (dh - 1);
  const date = new Date(epoch * 86400000);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

// ─── Tabular fallback (original algorithm) ─────────────────────────────────
export function gToJD(y, m, d) {
  return 367*y - Math.floor(7*(y+Math.floor((m+9)/12))/4) - Math.floor(3*(Math.floor((y+(m-9)/7)/100)+1)/4) + Math.floor(275*m/9) + d + 1721028.5;
}

export function jdToG(jd) {
  const z = Math.floor(jd + 0.5); const a = Math.floor((z-1867216.25)/36524.25);
  const A = z + 1 + a - Math.floor(a/4); const B = A + 1524; const C = Math.floor((B-122.1)/365.25);
  const D = Math.floor(365.25*C); const E = Math.floor((B-D)/30.6001);
  const day = B-D-Math.floor(30.6001*E);
  const month = E<14 ? E-1 : E-13;
  const year = month>2 ? C-4716 : C-4715;
  return { year, month, day };
}

function gToH_tabular(y, m, d) {
  const jd = Math.floor(gToJD(y,m,d) + 0.5);
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l-1)/10631); l = l - 10631*n + 354;
  const j = Math.floor((10985-l)/5316)*Math.floor((50*l)/17719) + Math.floor(l/5670)*Math.floor((43*l)/15238);
  l = l - Math.floor((30-j)/15)*Math.floor((17719*j)/50) - Math.floor(j/16)*Math.floor((15238*j)/43) + 29;
  const mh = Math.floor((24*l)/709);
  const dh = l - Math.floor((709*mh)/24);
  const yh = 30*n + j - 30;
  return { year: yh, month: mh, day: dh };
}

function hToG_tabular(yh, mh, dh) {
  const jd = Math.floor((11*yh+3)/30) + 354*yh + 30*mh - Math.floor((mh-1)/2) + dh + 1948440 - 385;
  return jdToG(jd + 0.5);
}

// ─── Public API (KHGT-first, tabular fallback) ─────────────────────────────
export function gToH(y, m, d) {
  return gToH_KHGT(y, m, d) || gToH_tabular(y, m, d);
}

export function hToG(yh, mh, dh) {
  return hToG_KHGT(yh, mh, dh) || hToG_tabular(yh, mh, dh);
}

export function hijriMonthDays(yh, mh) {
  const entry = KHGT_EPOCHS.find(e => e.hy === yh && e.hm === mh);
  if (entry) return entry.days;
  // Fallback: compute from Gregorian difference
  const g1 = hToG(yh, mh, 1);
  const g2 = hToG(mh===12 ? yh+1 : yh, mh===12 ? 1 : mh+1, 1);
  const d1 = new Date(g1.year, g1.month-1, g1.day);
  const d2 = new Date(g2.year, g2.month-1, g2.day);
  return Math.round((d2-d1)/(1000*60*60*24));
}

export function gregorianMonthDays(y, m) {
  return new Date(y, m, 0).getDate();
}

export function dateToKey(d) { return `${d.year}-${d.month}-${d.day}`; }
