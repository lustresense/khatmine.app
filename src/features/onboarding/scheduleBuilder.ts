import type {
  CheckedMap,
  CustomSlot,
  KhatamPlanResult,
  KhatmineState,
  ProfileId,
  ProgressStats,
  ReadingSlotRatio,
  ScheduleDay,
} from '../../shared/types';
import { getProfileById } from '../../shared/data/profiles';
import { gToH } from '../../shared/utils/hijri';

export function getRemainingPages(total: string | number, current: string | number): number {
  return Math.max(0, (Number(total) || 0) - (Number(current) || 0));
}

export function canProceedToStep2(total: string, current: string): boolean {
  const tot = Number(total);
  const cur = Number(current);
  return tot > 0 && current !== '' && cur >= 0 && cur < tot;
}

export function getRangeDaysCount(startIso: string | null, endIso: string | null): number {
  if (!startIso || !endIso) return 0;
  const a = new Date(startIso);
  const b = new Date(endIso);
  a.setHours(0, 0, 0, 0);
  b.setHours(0, 0, 0, 0);
  return Math.round((b.getTime() - a.getTime()) / 86400000) + 1;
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

export function getTargetDaysCount(
  mode: 'days' | 'range',
  days: string,
  startIso: string | null,
  endIso: string | null
): number {
  return mode === 'days' ? Number(days) || 0 : getRangeDaysCount(startIso, endIso);
}

export function getPagesPerDayEstimate(state: Pick<
  KhatmineState,
  'total' | 'current' | 'mode' | 'days' | 'start' | 'end'
>): number {
  const d = getTargetDaysCount(state.mode, state.days, state.start, state.end);
  return d > 0 ? getRemainingPages(state.total, state.current) / d : 0;
}

export function getDefaultCustomSlots(ppdEstimate: number): CustomSlot[] {
  const est = Math.round(ppdEstimate);
  return getProfileById('merata').slots.map((s) => ({
    name: s[0],
    pages: Math.round(est * 0.2),
  }));
}

export function getProfileSlotRatios(
  profileId: ProfileId,
  customSlots: CustomSlot[]
): ReadingSlotRatio[] {
  if (profileId === 'custom') {
    const sum = customSlots.reduce((acc, s) => acc + s.pages, 0) || 1;
    return customSlots.map((s) => ({ name: s.name, p: s.pages / sum }));
  }
  return getProfileById(profileId).slots.map((s) => ({ name: s[0], p: s[1] }));
}

export function buildKhatamSchedule(
  state: Pick<
    KhatmineState,
    'total' | 'current' | 'mode' | 'days' | 'start' | 'end' | 'profile' | 'custom'
  >
): KhatamPlanResult {
  const total = Number(state.total) || 604;
  const cur = Number(state.current) || 0;
  const rem = Math.max(0, total - cur);

  let start: Date;
  let end: Date;
  let days: number;

  if (state.mode === 'days') {
    days = Math.max(1, Number(state.days) || 30);
    start = new Date();
    start.setHours(0, 0, 0, 0);
    end = new Date(start);
    end.setDate(end.getDate() + days - 1);
  } else {
    start = state.start ? new Date(state.start) : new Date();
    end = state.end ? new Date(state.end) : new Date(start);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    days = Math.max(1, getRangeDaysCount(start.toISOString(), end.toISOString()));
  }

  const ppd = rem / days;
  const slots = getProfileSlotRatios(state.profile, state.custom);
  const schedule: ScheduleDay[] = [];

  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const ps = cur + Math.round((i * rem) / days) + 1;
    const pe = Math.min(total, cur + Math.round(((i + 1) * rem) / days));
    const dp = Math.max(0, pe - ps + 1);
    const weightTotal = slots.reduce((sum, slot) => sum + Math.max(0, slot.p), 0);
    const weights = slots.map((slot) =>
      weightTotal > 0 ? Math.max(0, slot.p) / weightTotal : slots.length ? 1 / slots.length : 0
    );
    const allocations = weights.map((weight) => Math.floor(weight * dp));
    let remainder = dp - allocations.reduce((sum, pages) => sum + pages, 0);
    const remainders = weights
      .map((weight, index) => ({ index, fraction: weight * dp - allocations[index] }))
      .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
    for (let j = 0; j < remainder && j < remainders.length; j++) {
      allocations[remainders[j].index]++;
    }

    schedule.push({
      date: d.toISOString(),
      h: gToH(d.getFullYear(), d.getMonth() + 1, d.getDate()),
      ps,
      pe,
      dp,
      sessions: slots.map((slot, index) => ({ name: slot.name, pages: allocations[index] })),
    });
  }

  return {
    rem,
    days,
    ppd,
    start: start.toISOString(),
    end: end.toISOString(),
    schedule,
    profile: state.profile,
    slots,
  };
}

export function isSessionChecked(checked: CheckedMap, key: string, pages: number): boolean {
  return pages === 0 || Boolean(checked[key]);
}

export function calculateProgress(result: KhatamPlanResult, checked: CheckedMap): ProgressStats {
  let total = 0;
  let done = 0;
  let sTot = 0;
  let sDone = 0;

  result.schedule.forEach((d, i) => {
    d.sessions.forEach((s) => {
      const ok = isSessionChecked(checked, `${i}_${s.name}`, s.pages);
      total += s.pages;
      sTot++;
      if (ok) {
        done += s.pages;
        sDone++;
      }
    });
  });

  return {
    total,
    done,
    sTot,
    sDone,
    pct: total ? Math.round((done / total) * 100) : 0,
  };
}

export function getTodayIndex(result: KhatamPlanResult): number {
  const start = new Date(result.start);
  const today = new Date();
  const startDay = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const todayDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((todayDay - startDay) / 86400000);
}

export function getArtStepFromPct(pct: number): number {
  return pct >= 100 ? 4 : pct >= 67 ? 3 : pct >= 34 ? 2 : pct > 0 ? 1 : 0;
}
