import type { HijriDate, GregorianDateParts } from "../types.ts";

/**
 * KHGT (Kalender Hijriah Global Tunggal) Muhammadiyah
 * Berbasis hisab hakiki wujudul hilal / kriteria imkanur rukyat global Majelis Tarjih PP Muhammadiyah
 * Sesuai hijriyah_khgt (MIT)
 */
export const KHGT_MONTHS: readonly string[] = [
  "Muharram",
  "Safar",
  "Rabi'ul Awwal",
  "Rabi'ul Akhir",
  "Jumadil Awwal",
  "Jumadil Akhir",
  "Rajab",
  "Sya'ban",
  "Ramadhan",
  "Syawal",
  "Dzulqa'dah",
  "Dzulhijjah",
];

// Table of KHGT 1446-1448 H (PP Muhammadiyah)
export const KHGT_TABLE: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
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

export function gToKhgt(y: number, m: number, d: number, manualDayAdjustment: number = 0): HijriDate {
  const adjustedEpoch = epochDay(y, m, d) + manualDayAdjustment;
  for (let i = KHGT_EPOCHS.length - 1; i >= 0; i--) {
    const e = KHGT_EPOCHS[i];
    if (adjustedEpoch >= e.ep && adjustedEpoch < e.ep + e.days) {
      return { year: e.hy, month: e.hm, day: adjustedEpoch - e.ep + 1 };
    }
  }

  return fallbackG2H(adjustedEpoch);
}

function fallbackG2H(targetEpoch: number): HijriDate {
  const jd = targetEpoch + 2440587.5;
  let l = Math.floor(jd + 0.5) - 1948440 + 10632;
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
