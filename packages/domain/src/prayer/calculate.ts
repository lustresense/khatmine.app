import type { CityPreset, PrayerTimesResult } from "./types.ts";
import { ALL_CITIES } from "./cities.ts";
import { Coordinates, CalculationMethod, PrayerTimes, Madhab } from "adhan";

export function calculateQiblaDirection(latitude: number, longitude: number): number {
  const makkahLat = 21.4225241 * (Math.PI / 180);
  const makkahLng = 39.8261818 * (Math.PI / 180);
  const userLat = latitude * (Math.PI / 180);
  const userLng = longitude * (Math.PI / 180);

  const dLng = makkahLng - userLng;
  const y = Math.sin(dLng);
  const x = Math.cos(userLat) * Math.tan(makkahLat) - Math.sin(userLat) * Math.cos(dLng);
  let qibla = Math.atan2(y, x) * (180 / Math.PI);
  return (qibla + 360) % 360;
}

function formatTime(date: Date, timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone,
      hour12: false,
    }).format(date);
  } catch {
    return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
  }
}

export function calculatePrayerTimes(
  cityOrCoords: CityPreset | { latitude: number; longitude: number; timezone?: string; name?: string },
  date: Date = new Date()
): PrayerTimesResult {
  const latitude = cityOrCoords.latitude;
  const longitude = cityOrCoords.longitude;
  const timezone = cityOrCoords.timezone || "Asia/Jakarta";
  const name = ("name" in cityOrCoords && cityOrCoords.name) || "Lokasi Saat Ini";

  const coords = new Coordinates(latitude, longitude);

  // Kemenag RI parameter: Subuh 20 deg, Isya 18 deg, Shafi madhhab
  const params = CalculationMethod.Singapore();
  params.fajrAngle = 20;
  params.ishaAngle = 18;
  params.madhab = Madhab.Shafi;

  // Ikhtiyat buffer (+2 minutes standard in Indonesia)
  params.adjustments.fajr = 2;
  params.adjustments.sunrise = -2;
  params.adjustments.dhuhr = 2;
  params.adjustments.asr = 2;
  params.adjustments.maghrib = 2;
  params.adjustments.isha = 2;

  const pTimes = new PrayerTimes(coords, date, params);

  const times = {
    fajr: formatTime(pTimes.fajr, timezone),
    sunrise: formatTime(pTimes.sunrise, timezone),
    dhuhr: formatTime(pTimes.dhuhr, timezone),
    asr: formatTime(pTimes.asr, timezone),
    maghrib: formatTime(pTimes.maghrib, timezone),
    isha: formatTime(pTimes.isha, timezone),
  };

  const rawDates = {
    fajr: pTimes.fajr.toISOString(),
    sunrise: pTimes.sunrise.toISOString(),
    dhuhr: pTimes.dhuhr.toISOString(),
    asr: pTimes.asr.toISOString(),
    maghrib: pTimes.maghrib.toISOString(),
    isha: pTimes.isha.toISOString(),
  };

  const now = date.getTime();
  let nextPrayer = { name: "Subuh (Besok)", time: times.fajr };
  if (now < pTimes.fajr.getTime()) {
    nextPrayer = { name: "Subuh", time: times.fajr };
  } else if (now < pTimes.sunrise.getTime()) {
    nextPrayer = { name: "Terbit", time: times.sunrise };
  } else if (now < pTimes.dhuhr.getTime()) {
    nextPrayer = { name: "Dzuhur", time: times.dhuhr };
  } else if (now < pTimes.asr.getTime()) {
    nextPrayer = { name: "Ashar", time: times.asr };
  } else if (now < pTimes.maghrib.getTime()) {
    nextPrayer = { name: "Maghrib", time: times.maghrib };
  } else if (now < pTimes.isha.getTime()) {
    nextPrayer = { name: "Isya", time: times.isha };
  }

  return {
    city: name,
    date: date.toISOString().split("T")[0],
    times,
    rawDates,
    nextPrayer,
  };
}

export { ALL_CITIES } from "./cities.ts";
