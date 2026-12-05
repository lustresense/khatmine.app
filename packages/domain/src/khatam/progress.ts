import type {CheckedMap,KhatamPlanResult,ProgressStats} from '../types';

function sessionKey(i: number, sIdx: number): string {
  // UI format: dayIdx-sessionIdx (used by SchedulePage/Dashboard)
  return `${i}-${sIdx}`;
}

function legacySessionKey(i: number, name: string): string {
  // Legacy format: dayIdx_sessionName (used by calculateProgress)
  return `${i}_${name}`;
}

export function isSessionChecked(checked: CheckedMap, i: number, sIdx: number, name: string, pages: number): boolean {
  if (pages === 0) return true;
  const uiKey = sessionKey(i, sIdx);
  const legacyKey = legacySessionKey(i, name);
  // UI key takes precedence: if explicitly set (true/false), use it.
  // Only fall back to legacy key if UI key is undefined.
  const uiVal = checked[uiKey];
  if (uiVal !== undefined) return Boolean(uiVal);
  return Boolean(checked[legacyKey]);
}

export function calculateProgress(result: KhatamPlanResult, checked: CheckedMap): ProgressStats {
  let total = 0;
  let done = 0;
  let sTot = 0;
  let sDone = 0;

  result.schedule.forEach((d, i) => {
    d.sessions.forEach((s, sIdx) => {
      const ok = isSessionChecked(checked, i, sIdx, s.name, s.pages);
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
