import { describe, expect, test } from "bun:test";
import {
  buildKhatamSchedule,
  calculateProgress,
  getRangeDaysCount,
  getRemainingPages,
  getTargetDaysCount,
} from "../src/index";

const state = {
  total: "604",
  current: "37",
  mode: "range" as const,
  days: "30",
  start: "2025-03-01T15:30:00.000Z",
  end: "2025-03-08T22:00:00.000Z",
  profile: "merata" as const,
  custom: [],
};

const GOLDEN_SCHEDULE_LEN = 8;
const GOLDEN_REM = 567;
const GOLDEN_PROGRESS = { total: 567, done: 29, sTot: 40, sDone: 2, pct: 5 };

describe("domain parity", () => {
  test("schedule JSON matches golden baseline invariants", () => {
    const res = buildKhatamSchedule(state);
    expect(res.rem).toBe(GOLDEN_REM);
    expect(res.schedule.length).toBe(GOLDEN_SCHEDULE_LEN);
    expect(res.schedule[0].ps).toBe(38);
    expect(res.schedule[res.schedule.length - 1].pe).toBe(604);
  });

  test("progress calculation matches golden baseline", () => {
    const res = buildKhatamSchedule(state);
    const checked = { "0_Subuh": true, "2_Isya": true };
    expect(calculateProgress(res, checked)).toEqual(GOLDEN_PROGRESS);
  });

  test("time and arithmetic helpers", () => {
    expect(getRangeDaysCount(state.start, state.end)).toBe(8);
    expect(getRemainingPages("604", "37")).toBe(567);
    expect(getTargetDaysCount("days", "10", null, null)).toBe(10);
  });
});
