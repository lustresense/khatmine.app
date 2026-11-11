import type { CityPreset, PrayerTimesResult, PrayerCalculationOptions, PrayerAdjustmentMinutes } from "./types.ts";
import { ALL_CITIES } from "./cities.ts";
import { Coordinates, PrayerTimes } from "adhan";
import { getCalculationParameters } from "./methods.ts";
import { gToKhgt, KHGT_MONTHS } from "./khgt.ts";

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

function validateCoordinates(latitude: number, longitude: number): void {
  if (latitude > 90 || latitude < -90) {
    throw new Error(`Invalid latitude: ${latitude}. Must be between -90 and 90`);
  }
  if (longitude > 180 || longitude < -180) {
    throw new Error(`Invalid longitude: ${longitude}. Must be between -180 and 180`);
  }
}

function getCityDate(date: Date, timezone: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const year = parts.find(p => p.type === "year")?.value;
    const month = parts.find(p => p.type === "month")?.value;
    const day = parts.find(p => p.type === "day")?.value;
    return `${year}-${month}-${day}`;
  } catch {
    return date.toISOString().split("T")[0];
  }
}

function applyAdjustmentMinutes(date: Date, minutes?: number): Date {
  if (!minutes) return date;
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function calculatePrayerTimes(
  cityOrCoords: CityPreset | { latitude: number; longitude: number; timezone?: string; name?: string },
  date: Date = new Date(),
  options?: PrayerCalculationOptions
): PrayerTimesResult {
  const latitude = cityOrCoords.latitude;
  const longitude = cityOrCoords.longitude;
  const timezone = cityOrCoords.timezone || "Asia/Jakarta";
  const name = ("name" in cityOrCoords && cityOrCoords.name) || "Lokasi Saat Ini";

  validateCoordinates(latitude, longitude);

  const coords = new Coordinates(latitude, longitude);
  const params = getCalculationParameters(options?.method, options?.madhab);

  // Manual stepper adjustments per-prayer
  const adj = options?.adjustments;
  if (adj) {
    if (adj.fajr !== undefined) params.adjustments.fajr += adj.fajr;
    if (adj.sunrise !== undefined) params.adjustments.sunrise += adj.sunrise;
    if (adj.dhuhr !== undefined) params.adjustments.dhuhr += adj.dhuhr;
    if (adj.asr !== undefined) params.adjustments.asr += adj.asr;
    if (adj.maghrib !== undefined) params.adjustments.maghrib += adj.maghrib;
    if (adj.isha !== undefined) params.adjustments.isha += adj.isha;
  }

  // Extract city-local date components from input date (which is in UTC)
  const cityDateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const year = parseInt(cityDateParts.find(p => p.type === "year")?.value || "0");
  const month = parseInt(cityDateParts.find(p => p.type === "month")?.value || "0") - 1;
  const day = parseInt(cityDateParts.find(p => p.type === "day")?.value || "0");
  const hour = parseInt(cityDateParts.find(p => p.type === "hour")?.value || "0");
  const minute = parseInt(cityDateParts.find(p => p.type === "minute")?.value || "0");

  // Construct city-local date in host calendar (wall-clock time in the city)
  const cityLocalDate = new Date(year, month, day, hour, minute, 0, 0);

  // Get prayer times using the city-local date (adhan extracts ymd from this)
  const pTimes = new PrayerTimes(coords, cityLocalDate, params);

  // Dhuha: sunrise + 20 minutes (documented approximation from prototype)
  const dhuhaTime = new Date(pTimes.sunrise.getTime() + 20 * 60 * 1000);

  const times = {
    fajr: formatTime(pTimes.fajr, timezone),
    sunrise: formatTime(pTimes.sunrise, timezone),
    dhuha: formatTime(dhuhaTime, timezone),
    dhuhr: formatTime(pTimes.dhuhr, timezone),
    asr: formatTime(pTimes.asr, timezone),
    maghrib: formatTime(pTimes.maghrib, timezone),
    isha: formatTime(pTimes.isha, timezone),
  };

  const rawDates = {
    fajr: pTimes.fajr.toISOString(),
    sunrise: pTimes.sunrise.toISOString(),
    dhuha: dhuhaTime.toISOString(),
    dhuhr: pTimes.dhuhr.toISOString(),
    asr: pTimes.asr.toISOString(),
    maghrib: pTimes.maghrib.toISOString(),
    isha: pTimes.isha.toISOString(),
  };

  // Compare ORIGINAL input UTC date with prayer UTC instants directly
  const now = date.getTime();

  const fajrTime = pTimes.fajr.getTime();
  const dhuhrTime = pTimes.dhuhr.getTime();
  const asrTime = pTimes.asr.getTime();
  const maghribTime = pTimes.maghrib.getTime();
  const ishaTime = pTimes.isha.getTime();

  let nextPrayer = { name: "Subuh (Besok)", time: times.fajr, iso: rawDates.fajr };

  if (now < fajrTime) {
    nextPrayer = { name: "Subuh", time: times.fajr, iso: rawDates.fajr };
  } else if (now < dhuhrTime) {
    nextPrayer = { name: "Dzuhur", time: times.dhuhr, iso: rawDates.dhuhr };
  } else if (now < asrTime) {
    nextPrayer = { name: "Ashar", time: times.asr, iso: rawDates.asr };
  } else if (now < maghribTime) {
    nextPrayer = { name: "Maghrib", time: times.maghrib, iso: rawDates.maghrib };
  } else if (now < ishaTime) {
    nextPrayer = { name: "Isya", time: times.isha, iso: rawDates.isha };
  } else {
    // After Isha - next is tomorrow's Fajr
    const tomorrowDate = new Date(year, month, day + 1, 12, 0, 0, 0);
    const tomorrowPrayerTimes = new PrayerTimes(coords, tomorrowDate, params);
    const tomorrowFajrIso = tomorrowPrayerTimes.fajr.toISOString();
    const tomorrowFajrTime = formatTime(tomorrowPrayerTimes.fajr, timezone);
    nextPrayer = { name: "Subuh (Besok)", time: tomorrowFajrTime, iso: tomorrowFajrIso };
  }

  // KHGT calculation
  const khgtDate = gToKhgt(year, month + 1, day, options?.manualDayAdjustment || 0);
  const hijri = {
    year: khgtDate.year,
    month: khgtDate.month,
    day: khgtDate.day,
    monthName: KHGT_MONTHS[khgtDate.month - 1],
  };

  return {
    city: name,
    date: getCityDate(date, timezone),
    hijri,
    times,
    rawDates,
    nextPrayer,
  };
}

export { ALL_CITIES } from "./cities.ts";
export { PRAYER_CALCULATION_METHODS, getCalculationParameters } from "./methods.ts";
export { gToKhgt, KHGT_MONTHS, KHGT_TABLE } from "./khgt.ts";
