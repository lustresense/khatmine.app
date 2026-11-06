export interface CityPreset {
  id: string;
  name: string;
  province: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface PrayerTimesResult {
  city: string;
  date: string;
  times: {
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  rawDates: {
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  nextPrayer: {
    name: string;
    time: string;
  };
}
