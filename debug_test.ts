import { INDONESIA_CITIES } from "./packages/domain/src/prayer/cities.ts";
import { calculatePrayerTimes } from "./packages/domain/src/prayer/calculate.ts";

const jkt = INDONESIA_CITIES.find(c => c.id === "jkt")!;

// Exact test case
const testDate = new Date("2026-11-05T20:00:00Z");
console.log("Test date:", testDate.toISOString());
console.log("Test date getTime():", testDate.getTime());

const nowInCity = new Date(testDate.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
console.log("nowInCity:", nowInCity.toString());
console.log("nowInCity getTime():", nowInCity.getTime());

const result = calculatePrayerTimes(jkt, testDate);
console.log("\nResult:");
console.log("date:", result.date);
console.log("nextPrayer:", result.nextPrayer);
console.log("times.fajr:", result.times.fajr);
console.log("rawDates.fajr:", result.rawDates.fajr);
