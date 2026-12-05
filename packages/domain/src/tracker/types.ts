export type PrayerName = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";
export const PRAYER_NAMES: readonly PrayerName[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
export type PrayerCheck = Partial<Record<PrayerName, boolean>>;
export interface PrayerDayRecord { date: string; checks: PrayerCheck }
export type FastType = "ramadan" | "qadha" | "sunnah";
export type FastStatus = "fasting" | "not_fasting" | "excused";
export interface FastDayRecord { date: string; type: FastType; status: FastStatus; note?: string }
export interface FastCounters { ramadan: number; qadha: number; sunnah: number }
export interface FastSummary { counters: FastCounters; records: FastDayRecord[] }
