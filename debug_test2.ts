import { INDONESIA_CITIES } from "./packages/domain/src/prayer/cities.ts";
import { calculatePrayerTimes } from "./packages/domain/src/prayer/calculate.ts";

const jkt = INDONESIA_CITIES.find(c => c.id === "jkt")!;

// Test with UTC date - should be 03:00 Jakarta Nov 6
const testDate = new Date("2026-11-05T20:00:00Z");
console.log("Test date:", testDate.toISOString());
console.log("Test date.getTime():", testDate.getTime());

// What does adhan give us?
const { Coordinates, CalculationMethod, PrayerTimes, Madhab } = await import("adhan");
const coords = new Coordinates(jkt.latitude, jkt.longitude);
const params = CalculationMethod.Singapore();
params.fajrAngle = 20;
params.ishaAngle = 18;
params.madhab = Madhab.Shafi;
params.adjustments.fajr = 2;
params.adjustments.sunrise = -2;
params.adjustments.dhuhr = 2;
params.adjustments.asr = 2;
params.adjustments.maghrib = 2;
params.adjustments.isha = 2;

// Using the input date as-is (UTC)
const pTimes = new PrayerTimes(coords, testDate, params);
console.log("\npTimes.fajr (UTC):", pTimes.fajr.toISOString());
console.log("pTimes.fajr.getTime():", pTimes.fajr.getTime());
console.log("pTimes.sunrise (UTC):", pTimes.sunrise.toISOString());
console.log("pTimes.dhuhr (UTC):", pTimes.dhuhr.toISOString());

// The input date is 2026-11-05T20:00:00Z
// In Jakarta thats 2026-11-06 03:00:00
