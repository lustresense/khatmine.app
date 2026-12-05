import { describe, expect, test } from "bun:test";
import * as scheduler from "./scheduler";

const state = {
  total: "20",
  current: "0",
  mode: "range" as const,
  days: "2",
  start: "2025-03-01T00:00:00.000Z",
  end: "2025-03-02T00:00:00.000Z",
  profile: "custom" as const,
  custom: [{ name: "Subuh", pages: 3 }, { name: "Isya", pages: 2 }],
};

function progress(checked: Record<string, boolean>) {
  return scheduler.calculateProgress(scheduler.buildKhatamSchedule(state), checked);
}

describe("client scheduler progress keys", () => {
  test("Dashboard dash-index keys count exact pages across days and sessions", () => {
    expect(progress({ "0-0": true, "1-1": true })).toEqual({
      total: 20, done: 10, sTot: 4, sDone: 2, pct: 50,
    });
  });

  test("legacy underscore-name keys remain supported", () => {
    expect(progress({ "0_Subuh": true, "1_Isya": true })).toEqual({
      total: 20, done: 10, sTot: 4, sDone: 2, pct: 50,
    });
  });

  test("both formats for one session count only once", () => {
    expect(progress({ "0-0": true, "0_Subuh": true })).toEqual({
      total: 20, done: 6, sTot: 4, sDone: 1, pct: 30,
    });
  });

  test("explicit UI false overrides legacy true", () => {
    expect(progress({ "0-0": false, "0_Subuh": true })).toEqual({
      total: 20, done: 0, sTot: 4, sDone: 0, pct: 0,
    });
  });

  test("explicit UI true overrides legacy false", () => {
    expect(progress({ "0-0": true, "0_Subuh": false })).toEqual({
      total: 20, done: 6, sTot: 4, sDone: 1, pct: 30,
    });
  });

  test("missing UI keys fall back independently to legacy values", () => {
    expect(progress({ "0_Subuh": false, "1_Isya": true })).toEqual({
      total: 20, done: 4, sTot: 4, sDone: 1, pct: 20,
    });
  });

  test("absent and unrelated keys do not complete sessions", () => {
    expect(progress({ "99-0": true, "0_Unknown": true })).toEqual({
      total: 20, done: 0, sTot: 4, sDone: 0, pct: 0,
    });
  });

  test("zero-page sessions remain automatically complete", () => {
    const result = scheduler.buildKhatamSchedule({ ...state, current: "20" });
    expect(scheduler.calculateProgress(result, { "0-0": false })).toEqual({
      total: 0, done: 0, sTot: 4, sDone: 4, pct: 0,
    });
  });

  test("public isSessionChecked keeps the existing three-argument API", () => {
    expect(typeof scheduler.isSessionChecked).toBe("function");
    expect(scheduler.isSessionChecked({ "0-0": true }, "0-0", 6)).toBe(true);
    expect(scheduler.isSessionChecked({ "0-0": false }, "0-0", 6)).toBe(false);
    expect(scheduler.isSessionChecked({}, "0-0", 6)).toBe(false);
    expect(scheduler.isSessionChecked({}, "0-0", 0)).toBe(true);
  });
});
