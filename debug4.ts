import { INDONESIA_CITIES } from "./packages/domain/src/prayer/cities.ts";
import { calculatePrayerTimes } from "./packages/domain/src/prayer/calculate.ts";

const jkt = INDONESIA_CITIES.find(c => c.id === "jkt")!;

// 03:00 Jakarta Nov 6 = 2026-11-05T20:00:00Z
const testDate = new Date("2026-11-05T20:00:00Z");
console.log("Input UTC:", testDate.toISOString());
console.log("Input date object:", testDate);

const nowInJakarta = new Date(testDate.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
console.log("In Jakarta:", nowInJakarta.toString());

// Test with ISO string with timezone
const testDate2 = new Date("2026-11-06T03:00:00+07:00");
console.log("\nWith ISO +07:00:", testDate2.toISOString());
const nowInJakarta2 = new Date(testDate2.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
console.log("In Jakarta:", nowInJakarta2.toString());

const result = calculatePrayerTimes(jkt, testDate);
console.log("\nResult:", result.nextPrayer);
console.log("Date field:", result.date);
