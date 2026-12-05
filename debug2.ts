import { INDONESIA_CITIES } from "./packages/domain/src/prayer/cities.ts";
import { calculatePrayerTimes } from "./packages/domain/src/prayer/calculate.ts";

const jkt = INDONESIA_CITIES.find(c => c.id === "jkt")!;

// Test date boundary: 2026-11-06T16:00:00Z = 23:00 Jakarta Nov 6 (after Isha)
const testDate = new Date("2026-11-06T16:00:00Z");
console.log("Input UTC:", testDate.toISOString());
const nowInJakarta = new Date(testDate.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
console.log("In Jakarta:", nowInJakarta.toString());

const result = calculatePrayerTimes(jkt, testDate);
console.log("Result date:", result.date);
console.log("Next prayer:", result.nextPrayer);
console.log("rawDates.fajr:", result.rawDates.fajr);
const fajrDate = new Date(result.rawDates.fajr);
console.log("fajrDate UTC:", fajrDate.toISOString());
console.log("fajrDate UTC day:", fajrDate.getUTCDate());
console.log("fajrDate Jakarta:", fajrDate.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
