import { INDONESIA_CITIES } from "./packages/domain/src/prayer/cities.ts";
import { calculatePrayerTimes } from "./packages/domain/src/prayer/calculate.ts";

const jkt = INDONESIA_CITIES.find(c => c.id === "jkt")!;

// Test: 2026-11-06T03:00:00Z = 10:00 Jakarta time (UTC+7)
// Fajr is ~04:07 Jakarta time, so 10:00 should be after Fajr -> Dzuhur
const testDate = new Date("2026-11-06T03:00:00Z");
console.log("Input UTC:", testDate.toISOString());
const nowInJakarta = new Date(testDate.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
console.log("In Jakarta:", nowInJakarta.toString());
console.log("Jakarta hours:", nowInJakarta.getHours(), ":", nowInJakarta.getMinutes());

const result = calculatePrayerTimes(jkt, testDate);
console.log("Result:", result);
console.log("Date field:", result.date);
console.log("Times:", result.times);

// What about 2026-11-05T20:00:00Z = 03:00 Jakarta (Nov 6) -> before Fajr
const testDate2 = new Date("2026-11-05T20:00:00Z");
console.log("\n--- Test 2 ---");
console.log("Input UTC:", testDate2.toISOString());
const nowInJakarta2 = new Date(testDate2.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
console.log("In Jakarta:", nowInJakarta2.toString());
const result2 = calculatePrayerTimes(jkt, testDate2);
console.log("Result nextPrayer:", result2.nextPrayer);
