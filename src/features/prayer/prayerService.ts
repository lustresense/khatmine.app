export interface PrayerTime { name: string; at: string; active?: boolean }
/** Demo schedule for the prototype; not a live religious timetable. */
export function getDemoPrayerTimes(now = new Date()): PrayerTime[] {
  const current = now.getHours() * 60 + now.getMinutes();
  const rows: PrayerTime[] = [['Subuh','04:32'],['Zuhur','11:52'],['Asar','15:12'],['Magrib','17:48'],['Isya','18:58']].map(([name,at]) => ({ name, at }));
  const upcoming = rows.findIndex(({at}) => { const [h,m]=at.split(':').map(Number); return h*60+m >= current; });
  if (upcoming >= 0) rows[upcoming].active = true;
  return rows;
}
