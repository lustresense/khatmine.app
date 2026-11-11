import { describe, expect, test } from "bun:test";
import { recordPrayer, summarizePrayerRange, recordFast, summarizeFasts } from "../src/tracker/index.ts";

describe("local prayer and fasting tracker", () => {
  test("records explicit prayer checks and computes consistency", () => {
    const records = recordPrayer([], "2026-03-01", "fajr", true);
    const updated = recordPrayer(records, "2026-03-01", "isha", true);
    const result = summarizePrayerRange(updated, "2026-03-01", "2026-03-02");
    expect(result).toMatchObject({ totalPrayers: 10, completedPrayers: 2, consistencyPct: 20 });
  });
  test("validates dates and rejects invalid prayer names", () => {
    expect(() => recordPrayer([], "2026-02-30", "fajr", true)).toThrow();
    expect(() => recordPrayer([], "2026-03-01", "sunrise" as never, true)).toThrow();
  });
  test("tracks fasting types explicitly; non-fast records do not create qadha debt", () => {
    const records = recordFast([], { date: "2026-03-01", type: "ramadan", status: "not_fasting" });
    expect(summarizeFasts(records).counters).toEqual({ ramadan: 0, qadha: 0, sunnah: 0 });
  });
  test("counts completed fasts by user-selected type and replaces date idempotently", () => {
    let records = recordFast([], { date: "2026-03-02", type: "qadha", status: "fasting" });
    records = recordFast(records, { date: "2026-03-03", type: "sunnah", status: "fasting" });
    records = recordFast(records, { date: "2026-03-02", type: "ramadan", status: "fasting" });
    expect(summarizeFasts(records).counters).toEqual({ ramadan: 1, qadha: 0, sunnah: 1 });
    expect(records).toHaveLength(2);
  });
});
