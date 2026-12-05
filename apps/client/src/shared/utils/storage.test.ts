import { expect, test, describe } from "bun:test";
import {
  validatePersistedState,
  parsePersistedState,
  getStateKey,
  getPendingKey,
  getCartKey,
  getCheckedKey,
  getPreferencesKey,
  getBookmarksKey,
  getProgressKey,
} from "./storage";
import type { KhatamPlanResult, ScheduleDay, KhatmineState } from "../types";

const validScheduleDay: ScheduleDay = {
  date: "2024-01-01",
  h: { year: 1445, month: 7, day: 20 },
  ps: 1,
  pe: 2,
  dp: 2,
  sessions: [{ name: "fajr", pages: 1 }, { name: "asr", pages: 1 }],
};

const validResult: KhatamPlanResult = {
  rem: 604,
  days: 30,
  ppd: 20,
  start: "2024-01-01",
  end: "2024-01-30",
  schedule: [validScheduleDay],
  profile: "santri",
  slots: [{ name: "fajr", p: 0.5 }, { name: "asr", p: 0.5 }],
};

const validState: KhatmineState = {
  name: "Test",
  kitab: "Test Kitab",
  total: "604",
  current: "1",
  mode: "days",
  days: "30",
  start: "2024-01-01",
  end: "2024-01-30",
  rs: "start",
  profile: "santri",
  custom: [],
  result: validResult,
  checked: { "1": true, "2": false },
  showSched: true,
  cart: { "item1": 2, "item2": 1 },
  readerPage: 100,
  bookmarkedPages: [1, 50, 100],
  demoCity: "Jakarta",
  demoHeading: 90,
};

describe("storage validation", () => {
  test("malformed persisted schedule must not crash - null input", () => {
    const result = validatePersistedState(null);
    expect(result).toEqual({});
  });

  test("malformed persisted schedule must not crash - undefined input", () => {
    const result = validatePersistedState(undefined);
    expect(result).toEqual({});
  });

  test("malformed persisted schedule must not crash - array input", () => {
    const result = validatePersistedState([1, 2, 3]);
    expect(result).toEqual({});
  });

  test("malformed persisted schedule must not crash - string input", () => {
    const result = validatePersistedState("not an object");
    expect(result).toEqual({});
  });

  test("malformed persisted schedule must not crash - number input", () => {
    const result = validatePersistedState(42);
    expect(result).toEqual({});
  });

  test("malformed persisted schedule must not crash - boolean input", () => {
    const result = validatePersistedState(true);
    expect(result).toEqual({});
  });

  test("malformed persisted schedule must not crash - invalid result (null schedule)", () => {
    const input = { ...validState, result: { ...validResult, schedule: null } };
    const result = validatePersistedState(input);
    expect(result.result).toBeNull();
  });

  test("malformed persisted schedule must not crash - invalid result (empty schedule)", () => {
    const input = { ...validState, result: { ...validResult, schedule: [] } };
    const result = validatePersistedState(input);
    expect(result.result).toBeNull();
  });

  test("malformed persisted schedule must not crash - invalid result (non-array schedule)", () => {
    const input = { ...validState, result: { ...validResult, schedule: "not array" } };
    const result = validatePersistedState(input);
    expect(result.result).toBeNull();
  });

  test("malformed persisted schedule must not crash - invalid result (missing schedule)", () => {
    const input = { ...validState, result: { rem: 1, days: 1, ppd: 1, start: "", end: "", profile: "santri", slots: [] } };
    const result = validatePersistedState(input);
    expect(result.result).toBeNull();
  });

  test("malformed persisted schedule rejected - nonempty schedule with [null] or [{}]", () => {
    const inputWithNullDay = { ...validState, result: { ...validResult, schedule: [null] } };
    expect(validatePersistedState(inputWithNullDay).result).toBeNull();

    const inputWithEmptyObjDay = { ...validState, result: { ...validResult, schedule: [{}] } };
    expect(validatePersistedState(inputWithEmptyObjDay).result).toBeNull();

    const inputWithCorruptDay = { ...validState, result: { ...validResult, schedule: [{ date: 123 }] } };
    expect(validatePersistedState(inputWithCorruptDay).result).toBeNull();
  });

  test("malformed persisted schedule must not crash - corrupt checked field", () => {
    const input = { ...validState, checked: "not an object" };
    const result = validatePersistedState(input);
    expect(result.checked).toEqual({});
  });

  test("malformed persisted schedule must not crash - corrupt cart field", () => {
    const input = { ...validState, cart: ["array not object"] };
    const result = validatePersistedState(input);
    expect(result.cart).toEqual({});
  });

  test("malformed persisted schedule must not crash - corrupt bookmarkedPages", () => {
    const input = { ...validState, bookmarkedPages: "not array" };
    const result = validatePersistedState(input);
    expect(result.bookmarkedPages).toEqual([]);
  });

  test("malformed persisted schedule must not crash - invalid readerPage (NaN)", () => {
    const input = { ...validState, readerPage: NaN };
    const result = validatePersistedState(input);
    expect(result.readerPage).toBe(1);
  });

  test("malformed persisted schedule must not crash - invalid readerPage (Infinity)", () => {
    const input = { ...validState, readerPage: Infinity };
    const result = validatePersistedState(input);
    expect(result.readerPage).toBe(1);
  });

  test("malformed persisted schedule must not crash - readerPage out of bounds (negative)", () => {
    const input = { ...validState, readerPage: -5 };
    const result = validatePersistedState(input);
    expect(result.readerPage).toBe(1);
  });

  test("malformed persisted schedule must not crash - readerPage out of bounds (too high)", () => {
    const input = { ...validState, readerPage: 1000 };
    const result = validatePersistedState(input);
    expect(result.readerPage).toBe(604);
  });

  test("malformed persisted schedule must not crash - bookmarkedPages with invalid entries", () => {
    const input = { ...validState, bookmarkedPages: [0, -1, 605, "abc", 3.14, null, 50] };
    const result = validatePersistedState(input);
    expect(result.bookmarkedPages).toEqual([50]);
  });

  test("valid scheduler output retained", () => {
    const result = validatePersistedState(validState);
    expect(result.result).toEqual(validResult);
    expect(result.readerPage).toBe(100);
    expect(result.bookmarkedPages).toEqual([1, 50, 100]);
    expect(result.checked).toEqual({ "1": true, "2": false });
    expect(result.cart).toEqual({ "item1": 2, "item2": 1 });
    expect(result.name).toBe("Test");
    expect(result.profile).toBe("santri");
    expect(result.showSched).toBe(true);
    expect(result.demoCity).toBe("Jakarta");
    expect(result.demoHeading).toBe(90);
  });

  test("checked sanitized - non-boolean values filtered", () => {
    const input = { ...validState, checked: { "1": true, "2": "yes", "3": 1, "4": false, "5": null } };
    const result = validatePersistedState(input);
    expect(result.checked).toEqual({ "1": true, "4": false });
  });

  test("checked sanitized - empty object remains", () => {
    const input = { ...validState, checked: {} };
    const result = validatePersistedState(input);
    expect(result.checked).toEqual({});
  });

  test("cart sanitized - non-number values filtered", () => {
    const input = { ...validState, cart: { "item1": 2, "item2": "two", "item3": 1.5, "item4": null } };
    const result = validatePersistedState(input);
    expect(result.cart).toEqual({ "item1": 2, "item3": 1.5 });
  });

  test("cart sanitized - empty object remains", () => {
    const input = { ...validState, cart: {} };
    const result = validatePersistedState(input);
    expect(result.cart).toEqual({});
  });

  test("parsePersistedState returns null for invalid JSON", () => {
    expect(parsePersistedState("not json")).toBeNull();
    expect(parsePersistedState("{ invalid }")).toBeNull();
    expect(parsePersistedState("")).toBeNull();
  });

  test("parsePersistedState returns validated state for valid JSON", () => {
    const json = JSON.stringify(validState);
    const result = parsePersistedState(json);
    expect(result).not.toBeNull();
    expect(result?.result).toEqual(validResult);
  });
});

describe("storage key isolation", () => {
  const guestMode: "guest" = "guest";
  const demoMode: "demo" = "demo";
  const realMode: "real" = "real";

  test("getStateKey - guest mode uses base key", () => {
    expect(getStateKey(guestMode)).toBe("khatmine-state");
    expect(getStateKey(guestMode, "some-uid")).toBe("khatmine-state");
    expect(getStateKey(guestMode, "")).toBe("khatmine-state");
  });

  test("getStateKey - demo mode uses demo suffix", () => {
    expect(getStateKey(demoMode)).toBe("khatmine-state:demo");
    expect(getStateKey(demoMode, "some-uid")).toBe("khatmine-state:demo");
    expect(getStateKey(demoMode, "")).toBe("khatmine-state:demo");
  });

  test("getStateKey - real mode with UID uses UID suffix", () => {
    expect(getStateKey(realMode, "user-123")).toBe("khatmine-state:user-123");
    expect(getStateKey(realMode, "abc")).toBe("khatmine-state:abc");
  });

  test("getStateKey - real mode missing/empty UID throws error", () => {
    expect(() => getStateKey(realMode)).toThrow();
    expect(() => getStateKey(realMode, "")).toThrow();
    expect(() => getStateKey(realMode, "   ")).toThrow();
    expect(() => getStateKey(realMode, undefined)).toThrow();
  });

  test("all get*Key functions throw in real mode with missing/empty/blank UID", () => {
    const keyFuncs = [
      getStateKey,
      getPendingKey,
      getCartKey,
      getCheckedKey,
      getPreferencesKey,
      getBookmarksKey,
      getProgressKey,
    ];
    for (const fn of keyFuncs) {
      expect(() => fn(realMode)).toThrow();
      expect(() => fn(realMode, "")).toThrow();
      expect(() => fn(realMode, "   ")).toThrow();
      expect(() => fn(realMode, undefined)).toThrow();
    }
  });

  test("getStateKey - isolate guest/demo/UID keys are distinct", () => {
    const guestKey = getStateKey(guestMode);
    const demoKey = getStateKey(demoMode);
    const realKeyWithUid = getStateKey(realMode, "user-123");

    expect(guestKey).toBe("khatmine-state");
    expect(demoKey).toBe("khatmine-state:demo");
    expect(realKeyWithUid).toBe("khatmine-state:user-123");

    expect(() => getStateKey(realMode)).toThrow();
    expect(() => getStateKey(realMode, "")).toThrow();
    expect(() => getStateKey(realMode, "   ")).toThrow();
    expect(() => getStateKey(realMode, undefined)).toThrow();

    expect(guestKey).not.toBe(demoKey);
    expect(guestKey).not.toBe(realKeyWithUid);
    expect(demoKey).not.toBe(realKeyWithUid);
  });

  test("getPendingKey - same isolation as state key", () => {
    expect(getPendingKey(guestMode)).toBe("khatmine_pendingSync");
    expect(getPendingKey(demoMode)).toBe("khatmine_pendingSync:demo");
    expect(getPendingKey(realMode, "user-123")).toBe("khatmine_pendingSync:user-123");
    expect(() => getPendingKey(realMode)).toThrow();
    expect(() => getPendingKey(realMode, "")).toThrow();
    expect(() => getPendingKey(realMode, "   ")).toThrow();
    expect(() => getPendingKey(realMode, undefined)).toThrow();
  });

  test("getCartKey - same isolation as state key", () => {
    expect(getCartKey(guestMode)).toBe("khatmine_cart");
    expect(getCartKey(demoMode)).toBe("khatmine_cart:demo");
    expect(getCartKey(realMode, "user-123")).toBe("khatmine_cart:user-123");
    expect(() => getCartKey(realMode)).toThrow();
    expect(() => getCartKey(realMode, "")).toThrow();
    expect(() => getCartKey(realMode, "   ")).toThrow();
    expect(() => getCartKey(realMode, undefined)).toThrow();
  });

  test("getCheckedKey - same isolation as state key", () => {
    expect(getCheckedKey(guestMode)).toBe("khatmine_checked");
    expect(getCheckedKey(demoMode)).toBe("khatmine_checked:demo");
    expect(getCheckedKey(realMode, "user-123")).toBe("khatmine_checked:user-123");
    expect(() => getCheckedKey(realMode)).toThrow();
    expect(() => getCheckedKey(realMode, "")).toThrow();
    expect(() => getCheckedKey(realMode, "   ")).toThrow();
    expect(() => getCheckedKey(realMode, undefined)).toThrow();
  });

  test("getPreferencesKey - same isolation as state key", () => {
    expect(getPreferencesKey(guestMode)).toBe("khatmine_preferences");
    expect(getPreferencesKey(demoMode)).toBe("khatmine_preferences:demo");
    expect(getPreferencesKey(realMode, "user-123")).toBe("khatmine_preferences:user-123");
    expect(() => getPreferencesKey(realMode)).toThrow();
    expect(() => getPreferencesKey(realMode, "")).toThrow();
    expect(() => getPreferencesKey(realMode, "   ")).toThrow();
    expect(() => getPreferencesKey(realMode, undefined)).toThrow();
  });

  test("getBookmarksKey - same isolation as state key", () => {
    expect(getBookmarksKey(guestMode)).toBe("khatmine_bookmarks");
    expect(getBookmarksKey(demoMode)).toBe("khatmine_bookmarks:demo");
    expect(getBookmarksKey(realMode, "user-123")).toBe("khatmine_bookmarks:user-123");
    expect(() => getBookmarksKey(realMode)).toThrow();
    expect(() => getBookmarksKey(realMode, "")).toThrow();
    expect(() => getBookmarksKey(realMode, "   ")).toThrow();
    expect(() => getBookmarksKey(realMode, undefined)).toThrow();
  });

  test("getProgressKey - same isolation as state key", () => {
    expect(getProgressKey(guestMode)).toBe("khatmine_progress");
    expect(getProgressKey(demoMode)).toBe("khatmine_progress:demo");
    expect(getProgressKey(realMode, "user-123")).toBe("khatmine_progress:user-123");
    expect(() => getProgressKey(realMode)).toThrow();
    expect(() => getProgressKey(realMode, "")).toThrow();
    expect(() => getProgressKey(realMode, "   ")).toThrow();
    expect(() => getProgressKey(realMode, undefined)).toThrow();
  });
});

describe("field type coercion and defaults", () => {
  test("string fields deleted when not string", () => {
    const input = { ...validState, name: 123, kitab: null, total: true };
    const result = validatePersistedState(input);
    expect(result.name).toBeUndefined();
    expect(result.kitab).toBeUndefined();
    expect(result.total).toBeUndefined();
  });

  test("mode validated against allowed values", () => {
    const input1 = { ...validState, mode: "invalid" };
    const result1 = validatePersistedState(input1);
    expect(result1.mode).toBeUndefined();

    const input2 = { ...validState, mode: "range" };
    const result2 = validatePersistedState(input2);
    expect(result2.mode).toBe("range");
  });

  test("profile validated against allowed values", () => {
    const input1 = { ...validState, profile: "invalid" };
    const result1 = validatePersistedState(input1);
    expect(result1.profile).toBeUndefined();

    const input2 = { ...validState, profile: "pekerja" };
    const result2 = validatePersistedState(input2);
    expect(result2.profile).toBe("pekerja");
  });

  test("rs validated against allowed values", () => {
    const input1 = { ...validState, rs: "invalid" };
    const result1 = validatePersistedState(input1);
    expect(result1.rs).toBeUndefined();

    const input2 = { ...validState, rs: "end" };
    const result2 = validatePersistedState(input2);
    expect(result2.rs).toBe("end");
  });

  test("showSched deleted when not boolean", () => {
    const input = { ...validState, showSched: "true" };
    const result = validatePersistedState(input);
    expect(result.showSched).toBeUndefined();
  });

  test("demoCity deleted when not string", () => {
    const input = { ...validState, demoCity: 123 };
    const result = validatePersistedState(input);
    expect(result.demoCity).toBeUndefined();
  });

  test("demoHeading deleted when not number", () => {
    const input = { ...validState, demoHeading: "90" };
    const result = validatePersistedState(input);
    expect(result.demoHeading).toBeUndefined();
  });

  test("start/end can be null or string", () => {
    const input1 = { ...validState, start: null, end: "2024-01-30" };
    const result1 = validatePersistedState(input1);
    expect(result1.start).toBeNull();
    expect(result1.end).toBe("2024-01-30");

    const input2 = { ...validState, start: 123, end: "2024-01-30" };
    const result2 = validatePersistedState(input2);
    expect(result2.start).toBeUndefined();
    expect(result2.end).toBe("2024-01-30");
  });

  test("custom deleted when not array", () => {
    const input1 = { ...validState, custom: "not array" };
    const result1 = validatePersistedState(input1);
    expect(result1.custom).toBeUndefined();

    const input2 = { ...validState, custom: [{ name: "slot", pages: 10 }] };
    const result2 = validatePersistedState(input2);
    expect(result2.custom).toEqual([{ name: "slot", pages: 10 }]);
  });
});
