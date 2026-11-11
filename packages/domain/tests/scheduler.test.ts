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

  test("UI key format (dash-index) works with calculateProgress", () => {
    const res = buildKhatamSchedule(state);
    // UI SchedulePage/Dashboard uses `${dayIdx}-${sessionIdx}` format
    const checked = { "0-0": true, "1-2": true }; // Day 0 session 0, Day 1 session 2
    const p = calculateProgress(res, checked);
    expect(p.sDone).toBe(2);
    expect(p.done).toBeGreaterThan(0);
    expect(p.pct).toBeGreaterThan(0);
  });

  test("legacy name-key format (underscore-name) still works", () => {
    const res = buildKhatamSchedule(state);
    // scheduler.ts calculateProgress uses `${i}_${s.name}`
    const checked = { "0_Subuh": true, "2_Isya": true };
    const p = calculateProgress(res, checked);
    expect(p.sDone).toBe(2);
    expect(p.done).toBe(29);
    expect(p.pct).toBe(5);
  });

  test("both key formats work together without double count", () => {
    const res = buildKhatamSchedule(state);
    // Same session marked with both key formats - should count once
    const checked = { "0-0": true, "0_Subuh": true }; // Same session: Day 0, session 0 (Subuh)
    const p = calculateProgress(res, checked);
    expect(p.sDone).toBe(1); // Not 2 - no double count
    expect(p.done).toBe(res.schedule[0].sessions[0].pages); // Pages of first session only
  });

  test("UI key explicit false overrides legacy true (regression)", () => {
    const res = buildKhatamSchedule(state);
    // User unchecked in UI (false) but legacy has true - UI false should win
    const checked = { "0-0": false, "0_Subuh": true };
    const p = calculateProgress(res, checked);
    expect(p.sDone).toBe(0);
    expect(p.done).toBe(0);
  });

  test("UI key explicit true overrides legacy false (regression)", () => {
    const res = buildKhatamSchedule(state);
    // User checked in UI (true) but legacy has false - UI true should win
    const checked = { "0-0": true, "0_Subuh": false };
    const p = calculateProgress(res, checked);
    expect(p.sDone).toBe(1);
    expect(p.done).toBe(res.schedule[0].sessions[0].pages);
  });

  test("UI key undefined falls back to legacy true", () => {
    const res = buildKhatamSchedule(state);
    // No UI key, only legacy true - should count as checked
    const checked = { "0_Subuh": true };
    const p = calculateProgress(res, checked);
    expect(p.sDone).toBe(1);
    expect(p.done).toBe(res.schedule[0].sessions[0].pages);
  });

  test("UI key undefined falls back to legacy false", () => {
    const res = buildKhatamSchedule(state);
    // No UI key, only legacy false - should count as unchecked
    const checked = { "0_Subuh": false };
    const p = calculateProgress(res, checked);
    expect(p.sDone).toBe(0);
    expect(p.done).toBe(0);
  });

  test("absent both keys defaults to false (pages > 0)", () => {
    const res = buildKhatamSchedule(state);
    // Neither key present - should be unchecked
    const checked = {};
    const p = calculateProgress(res, checked);
    expect(p.sDone).toBe(0);
    expect(p.done).toBe(0);
  });
});
