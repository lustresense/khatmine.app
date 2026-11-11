export interface CityPreset {
  id: string;
  name: string;
  province: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export type PrayerKey = "fajr" | "sunrise" | "dhuha" | "dhuhr" | "asr" | "maghrib" | "isha";
export type ObligatoryPrayerKey = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";
export type AdjustablePrayerKey = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export type PrayerMadhab = "shafi" | "hanafi";

export type PrayerNotificationMode = "disable" | "silent" | "athan" | "full_athan" | "beep";

export interface PrayerNotificationSetting {
  mode: PrayerNotificationMode;
  athanVoice?: string;
  beforeMinutes?: number;
  enabled: boolean;
}

export interface PrayerAdjustmentMinutes {
  fajr?: number;
  sunrise?: number;
  dhuhr?: number;
  asr?: number;
  maghrib?: number;
  isha?: number;
}

export interface PrayerCalculationOptions {
  method?: string;
  madhab?: PrayerMadhab;
  adjustments?: PrayerAdjustmentMinutes;
  manualDayAdjustment?: number; // KHGT day stepper (-2 to +2)
}

export interface PrayerTimesResult {
  city: string;
  date: string;
  hijri?: {
    year: number;
    month: number;
    day: number;
    monthName?: string;
  };
  times: {
    fajr: string;
    sunrise: string;
    dhuha: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  rawDates: {
    fajr: string;
    sunrise: string;
    dhuha: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  nextPrayer: {
    name: string;
    time: string;
    iso?: string;
  };
}
