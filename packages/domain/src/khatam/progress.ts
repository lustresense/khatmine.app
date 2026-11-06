import type {CheckedMap,KhatamPlanResult,ProgressStats} from '../types';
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

