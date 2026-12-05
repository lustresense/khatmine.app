import { INDONESIA_CITIES } from "./packages/domain/src/prayer/cities.ts";
import { calculatePrayerTimes } from "./packages/domain/src/prayer/calculate.ts";

const jkt = INDONESIA_CITIES.find(c => c.id === "jkt")!;

// 03:00 Jakarta = 20:00 UTC previous day (Nov 5)
const testDate = new Date("2026-11-05T20:00:00Z");
console.log("Test: 03:00 Jakarta (before Fajr)");
console.log("UTC:", testDate.toISOString());
const nowInJakarta = new Date(testDate.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
console.log("Jakarta:", nowInJakarta.toString());
const result = calculatePrayerTimes(jkt, testDate);
console.log("nextPrayer:", result.nextPrayer);
console.log("date:", result.date);

// 08:00 Jakarta = 01:00 UTC same day (Nov 6)
const testDate2 = new Date("2026-11-06T01:00:00Z");
console.log("\nTest: 08:00 Jakarta (between sunrise and Dhuhr)");
console.log("UTC:", testDate2.toISOString());
const nowInJakarta2 = new Date(testDate2.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
console.log("Jakarta:", nowInJakarta2.toString());
const result2 = calculatePrayerTimes(jkt, testDate2);
console.log("nextPrayer:", result2.nextPrayer);

// 12:30 Jakarta = 05:30 UTC same day
const testDate3 = new Date("2026-11-06T05:30:00Z");
console.log("\nTest: 12:30 Jakarta (between Dhuhr and Asr)");
console.log("UTC:", testDate3.toISOString());
const nowInJakarta3 = new Date(testDate3.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
console.log("Jakarta:", nowInJakarta3.toString());
const result3 = calculatePrayerTimes(jkt, testDate3);
console.log("nextPrayer:", result3.nextPrayer);

// 15:30 Jakarta = 08:30 UTC same day
const testDate4 = new Date("2026-11-06T08:30:00Z");
console.log("\nTest: 15:30 Jakarta (between Asr and Maghrib)");
console.log("UTC:", testDate4.toISOString());
const nowInJakarta4 = new Date(testDate4.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
console.log("Jakarta:", nowInJakarta4.toString());
const result4 = calculatePrayerTimes(jkt, testDate4);
console.log("nextPrayer:", result4.nextPrayer);

// 18:00 Jakarta = 11:00 UTC same day
const testDate5 = new Date("2026-11-06T11:00:00Z");
console.log("\nTest: 18:00 Jakarta (between Maghrib and Isha)");
console.log("UTC:", testDate5.toISOString());
const nowInJakarta5 = new Date(testDate5.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
console.log("Jakarta:", nowInJakarta5.toString());
const result5 = calculatePrayerTimes(jkt, testDate5);
console.log("nextPrayer:", result5.nextPrayer);

// 20:00 Jakarta = 13:00 UTC same day
const testDate6 = new Date("2026-11-06T13:00:00Z");
console.log("\nTest: 20:00 Jakarta (after Isha)");
console.log("UTC:", testDate6.toISOString());
const nowInJakarta6 = new Date(testDate6.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
console.log("Jakarta:", nowInJakarta6.toString());
const result6 = calculatePrayerTimes(jkt, testDate6);
console.log("nextPrayer:", result6.nextPrayer);

// Test date boundary: 23:00 Jakarta = 16:00 UTC (Nov 6)
const testDate7 = new Date("2026-11-06T16:00:00Z");
console.log("\nTest: 23:00 Jakarta (after Isha, date boundary)");
console.log("UTC:", testDate7.toISOString());
const nowInJakarta7 = new Date(testDate7.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
console.log("Jakarta:", nowInJakarta7.toString());
const result7 = calculatePrayerTimes(jkt, testDate7);
console.log("nextPrayer:", result7.nextPrayer);
console.log("rawDates.fajr:", result7.rawDates.fajr);
const fajrDate = new Date(result7.rawDates.fajr);
console.log("fajrDate UTC:", fajrDate.toISOString());
console.log("fajrDate Jakarta:", fajrDate.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
