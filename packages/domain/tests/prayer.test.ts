import { describe, expect, test } from "bun:test";
import { INDONESIA_CITIES } from "../src/prayer/cities.ts";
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
