import { describe, expect, test, beforeEach } from "bun:test";
import { INDONESIA_CITIES, ALL_CITIES } from "../src/prayer/cities.ts";
import { calculatePrayerTimes } from "../src/prayer/calculate.ts";

describe("Offline Prayer Times (Adhan-js + Kemenag RI)", () => {
  test("Has presets for major Indonesian cities", () => {
    expect(INDONESIA_CITIES.length).toBeGreaterThanOrEqual(8);
    const jkt = INDONESIA_CITIES.find(c => c.id === "jkt");
    expect(jkt).toBeDefined();
    expect(jkt?.latitude).toBeCloseTo(-6.2088);
  });

  test("Calculates valid times with Kemenag buffer for Jakarta", () => {
    const jkt = INDONESIA_CITIES[0];
    const testDate = new Date("2026-11-06T12:00:00Z");
    const result = calculatePrayerTimes(jkt, testDate);

    expect(result.city).toBe("Jakarta");
    expect(result.times.fajr).toMatch(/^\d{2}:\d{2}$/);
    expect(result.times.dhuhr).toMatch(/^\d{2}:\d{2}$/);
    expect(result.times.asr).toMatch(/^\d{2}:\d{2}$/);
    expect(result.times.maghrib).toMatch(/^\d{2}:\d{2}$/);
    expect(result.times.isha).toMatch(/^\d{2}:\d{2}$/);

    expect(result.nextPrayer).toBeDefined();
    expect(typeof result.nextPrayer.name).toBe("string");
  });
});

describe("Prayer Times Contract Regression", () => {
  const jkt = INDONESIA_CITIES.find(c => c.id === "jkt")!;
  const mks = INDONESIA_CITIES.find(c => c.id === "mks")!;
  const jyp = INDONESIA_CITIES.find(c => c.id === "jyp")!;

  test("returns dhuha in times object", () => {
    const testDate = new Date("2026-11-06T12:00:00Z");
    const result = calculatePrayerTimes(jkt, testDate);
    expect(result.times).toHaveProperty("dhuha");
    expect(result.times.dhuha).toMatch(/^\d{2}:\d{2}$/);
  });

  test("returns dhuha in rawDates object as ISO string", () => {
    const testDate = new Date("2026-11-06T12:00:00Z");
    const result = calculatePrayerTimes(jkt, testDate);
    expect(result.rawDates).toHaveProperty("dhuha");
    expect(result.rawDates.dhuha).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  });

  test("dhuha derived from sunrise with documented safe offset (~20 min)", () => {
    const testDate = new Date("2026-11-06T12:00:00Z");
    const result = calculatePrayerTimes(jkt, testDate);
    const sunrise = new Date(result.rawDates.sunrise);
    const dhuha = new Date(result.rawDates.dhuha);
    const diffMinutes = (dhuha.getTime() - sunrise.getTime()) / 60000;
    // Dhuha conventionally ~20 minutes after sunrise
    expect(diffMinutes).toBeGreaterThanOrEqual(15);
    expect(diffMinutes).toBeLessThanOrEqual(25);
  });

  test("nextPrayer uses obligatory prayers only (excludes sunrise and dhuha)", () => {
    // 05:30 Jakarta = 2026-11-05T22:30:00Z (between Fajr and sunrise)
    const testDate = new Date("2026-11-05T22:30:00Z");
    const result = calculatePrayerTimes(jkt, testDate);
    // Next should be Dhuhr, not Sunrise or Dhuha
    expect(["Dzuhur", "Ashar", "Maghrib", "Isya", "Subuh (Besok)"]).toContain(result.nextPrayer.name);
  });

  test("nextPrayer returns next-day Fajr (Subuh Besok) after Isha", () => {
    // 20:00 Jakarta = 2026-11-06T13:00:00Z (after Isha)
    const testDate = new Date("2026-11-06T13:00:00Z");
    const result = calculatePrayerTimes(jkt, testDate);
    expect(result.nextPrayer.name).toBe("Subuh (Besok)");
  });

  test("nextPrayer correctly identifies Fajr before Fajr time", () => {
    // 03:00 Jakarta = 2026-11-05T20:00:00Z (before Fajr at ~04:07)
    const testDate = new Date("2026-11-05T20:00:00Z");
    const result = calculatePrayerTimes(jkt, testDate);
    expect(result.nextPrayer.name).toBe("Subuh");
  });

  test("nextPrayer correctly identifies Dhuhr between sunrise and dhuhr", () => {
    // 08:00 Jakarta = 2026-11-06T01:00:00Z (between sunrise ~05:24 and Dhuhr ~11:40)
    const testDate = new Date("2026-11-06T01:00:00Z");
    const result = calculatePrayerTimes(jkt, testDate);
    expect(result.nextPrayer.name).toBe("Dzuhur");
  });

  test("nextPrayer correctly identifies Asr between Dhuhr and Asr", () => {
    // 12:30 Jakarta = 2026-11-06T05:30:00Z (between Dhuhr ~11:40 and Asr ~14:57)
    const testDate = new Date("2026-11-06T05:30:00Z");
    const result = calculatePrayerTimes(jkt, testDate);
    expect(result.nextPrayer.name).toBe("Ashar");
  });

  test("nextPrayer correctly identifies Maghrib between Asr and Maghrib", () => {
    // 15:30 Jakarta = 2026-11-06T08:30:00Z (between Asr ~14:57 and Maghrib ~17:49)
    const testDate = new Date("2026-11-06T08:30:00Z");
    const result = calculatePrayerTimes(jkt, testDate);
    expect(result.nextPrayer.name).toBe("Maghrib");
  });

  test("nextPrayer correctly identifies Isha between Maghrib and Isha", () => {
    // 18:00 Jakarta = 2026-11-06T11:00:00Z (between Maghrib ~17:49 and Isha ~19:02)
    const testDate = new Date("2026-11-06T11:00:00Z");
    const result = calculatePrayerTimes(jkt, testDate);
    expect(result.nextPrayer.name).toBe("Isya");
  });

  test("handles Jakarta timezone correctly (Asia/Jakarta)", () => {
    const testDate = new Date("2026-11-06T12:00:00Z");
    const result = calculatePrayerTimes(jkt, testDate);
    expect(result.city).toBe("Jakarta");
    expect(result.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("handles Makassar timezone correctly (Asia/Makassar)", () => {
    const testDate = new Date("2026-11-06T12:00:00Z");
    const result = calculatePrayerTimes(mks, testDate);
    expect(result.city).toBe("Makassar");
    expect(result.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("handles Jayapura timezone correctly (Asia/Jayapura)", () => {
    const testDate = new Date("2026-11-06T12:00:00Z");
    const result = calculatePrayerTimes(jyp, testDate);
    expect(result.city).toBe("Jayapura");
    expect(result.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("date boundary: midnight rollover handled with selected city timezone", () => {
    // 23:00 Jakarta = 2026-11-06T16:00:00Z (after Isha)
    const testDate = new Date("2026-11-06T16:00:00Z");
    const result = calculatePrayerTimes(jkt, testDate);
    expect(result.nextPrayer.name).toBe("Subuh (Besok)");
  });

  test("date boundary: next-day Fajr date is correct in nextPrayer.iso (city-local)", () => {
    // 23:00 Jakarta Nov 6 = 2026-11-06T16:00:00Z
    const testDate = new Date("2026-11-06T16:00:00Z");
    const result = calculatePrayerTimes(jkt, testDate);
    // rawDates.fajr should be today's fajr (Nov 6)
    const todayFajrDate = new Date(result.rawDates.fajr);
    const todayFajrInJakarta = todayFajrDate.toLocaleString("en-US", { timeZone: "Asia/Jakarta" });
    expect(todayFajrInJakarta).toContain("11/6/2026");
    // nextPrayer.iso should be tomorrow's fajr (Nov 7)
    const nextFajrDate = new Date(result.nextPrayer.iso!);
    const nextFajrInJakarta = nextFajrDate.toLocaleString("en-US", { timeZone: "Asia/Jakarta" });
    expect(nextFajrInJakarta).toContain("11/7/2026");
  });

  test("throws on invalid coordinates (lat > 90)", () => {
    const invalidCoords = { latitude: 91, longitude: 106.8456, timezone: "Asia/Jakarta" };
    const testDate = new Date("2026-11-06T12:00:00Z");
    expect(() => calculatePrayerTimes(invalidCoords, testDate)).toThrow();
  });

  test("throws on invalid coordinates (lon > 180)", () => {
    const invalidCoords = { latitude: -6.2088, longitude: 181, timezone: "Asia/Jakarta" };
    const testDate = new Date("2026-11-06T12:00:00Z");
    expect(() => calculatePrayerTimes(invalidCoords, testDate)).toThrow();
  });

  test("throws on invalid coordinates (lat < -90)", () => {
    const invalidCoords = { latitude: -91, longitude: 106.8456, timezone: "Asia/Jakarta" };
    const testDate = new Date("2026-11-06T12:00:00Z");
    expect(() => calculatePrayerTimes(invalidCoords, testDate)).toThrow();
  });

  test("ALL_CITIES exports same as INDONESIA_CITIES", () => {
    expect(ALL_CITIES).toBe(INDONESIA_CITIES);
  });

  test("CityPreset lookup by name works", () => {
    const jakarta = ALL_CITIES.find(c => c.name.toLowerCase() === "jakarta");
    expect(jakarta).toBeDefined();
    expect(jakarta?.id).toBe("jkt");
  });

  test("CityPreset lookup by name works for Makassar", () => {
    const makassar = ALL_CITIES.find(c => c.name.toLowerCase() === "makassar");
    expect(makassar).toBeDefined();
    expect(makassar?.id).toBe("mks");
  });

  test("CityPreset lookup by name works for Jayapura", () => {
    const jayapura = ALL_CITIES.find(c => c.name.toLowerCase() === "jayapura");
    expect(jayapura).toBeDefined();
    expect(jayapura?.id).toBe("jyp");
  });
});