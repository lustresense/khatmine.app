import type {
  CheckedMap,
  CustomSlot,
  ProfileId,
} from '../../shared/types';
import { getProfileById } from '../../shared/data/profiles';
import { getRangeDaysCount } from '../../shared/domain/khatam';
export {
  buildKhatamSchedule,
  calculateProgress,
  getPagesPerDayEstimate,
  getProfileSlotRatios,
  getRangeDaysCount,
  getRemainingPages,
  getTargetDaysCount,
  getTodayIndex,
  isSessionChecked,
} from '../../shared/domain/khatam';

export function canProceedToStep2(total: string, current: string): boolean {
  const tot = Number(total);
  const cur = Number(current);
  return tot > 0 && current !== '' && cur >= 0 && cur < tot;
}

export function canProceedToStep3(
  mode: 'days' | 'range',
  days: string,
  startIso: string | null,
  endIso: string | null
): boolean {
  if (mode === 'days') {
    return Number(days) > 0;
  }
  return Boolean(startIso && endIso && getRangeDaysCount(startIso, endIso) > 0);
}

export function getDefaultCustomSlots(ppdEstimate: number): CustomSlot[] {
  const est = Math.round(ppdEstimate);
  return getProfileById('merata').slots.map((s) => ({
    name: s[0],
    pages: Math.round(est * 0.2),
  }));
}

export function getArtStepFromPct(pct: number): number {
  return pct >= 100 ? 4 : pct >= 67 ? 3 : pct >= 34 ? 2 : pct > 0 ? 1 : 0;
}
