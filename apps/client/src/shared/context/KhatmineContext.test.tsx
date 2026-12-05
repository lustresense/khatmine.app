import { beforeEach, describe, expect, mock, test } from "bun:test";
import { buildKhatamSchedule, calculateProgress, isSessionChecked } from "../domain/khatam";
import { parsePersistedState } from "../utils/storage";
import type { KhatmineState } from "../types";

let current: KhatmineState;
let hookIndex = 0;
const syncProgressSync = mock(() => {});
const user = { uid: "toggle-test" };
const getAuthToken = async () => "test-token";
// Exercise the real provider callback; isolate hook lifecycle and remote I/O.
mock.module("react", () => ({
  default: {},
  createContext: () => ({ Provider: () => null }),
  useContext: () => null,
  useCallback: (callback: unknown) => callback,
  useMemo: (factory: () => unknown) => factory(),
  useRef: (value: unknown) => ({ current: value }),
  useEffect: () => {},
  useLayoutEffect: () => {},
  useState: (initial: unknown) => {
    if (hookIndex++ === 0) return [current, (update: (prev: KhatmineState) => KhatmineState) => { current = update(current); }];
    return [typeof initial === "function" ? initial() : initial, () => {}];
  },
}));
mock.module("./AuthContext", () => ({ useAuth: () => ({ user, isDemo: false, getAuthToken, loading: false }) }));
mock.module("../hooks/useSyncEngine", () => ({
  getCatalogWithCache: async () => ({ items: [], source: "fallback" }),
  useSyncEngine: () => ({ syncStatus: "idle", syncProgressSync }),
}));
const { DEFAULT_KHATMINE_STATE, KhatmineProvider } = await import("./KhatmineContext");
const result = buildKhatamSchedule({
  total: "20", current: "0", mode: "range", days: "2",
  start: "2025-03-01T00:00:00.000Z", end: "2025-03-02T00:00:00.000Z",
  profile: "custom", custom: [{ name: "Custom_after-work", pages: 3 }, { name: "Night", pages: 2 }],
});
function toggle(key: string) {
  hookIndex = 0;
  const tree = KhatmineProvider({ children: null }) as any;
  tree.props.value.toggleSession(key);
}
beforeEach(() => {
  // Deliberately different editable profile: persisted result owns session names.
  current = { ...DEFAULT_KHATMINE_STATE, result, checked: {}, profile: "santri", custom: [] };
  syncProgressSync.mockClear();
});

describe("context session toggles", () => {
  test("legacy true is unchecked on first click, persisted false survives, second click checks once", () => {
    current.checked = { "1_Custom_after-work": true, "0_Night": true };
    const previous = current;
    expect(calculateProgress(result, current.checked).done).toBe(10);
    toggle("1-0");
    expect(current.checked["1-0"]).toBe(false);
    expect(current.checked["1_Custom_after-work"]).toBe(true);
    expect(current.checked["0_Night"]).toBe(true);
    expect(previous.checked).toEqual({ "1_Custom_after-work": true, "0_Night": true });
    expect(current.result).toBe(result);
    expect(current.cart).toBe(previous.cart);
    expect(calculateProgress(result, current.checked).done).toBe(4);
    expect(syncProgressSync.mock.calls).toHaveLength(1);
    expect((syncProgressSync.mock.calls[0] as any)[2].checklist).toEqual(current.checked);
    current = { ...current, ...parsePersistedState(JSON.stringify(current)) };
    expect(isSessionChecked(current.checked, "1-0", 6, "1_Custom_after-work")).toBe(false);
    toggle("1-0");
    expect(current.checked["1-0"]).toBe(true);
    expect(calculateProgress(result, current.checked)).toMatchObject({ done: 10, sDone: 2 });
    expect(syncProgressSync.mock.calls).toHaveLength(2);
    expect((syncProgressSync.mock.calls[1] as any)[2].checklist).toEqual(current.checked);
  });

  test("nonlegacy session toggles true then false without changing other progress", () => {
    current.checked = { "0-1": true };
    toggle("1-0");
    expect(current.checked).toEqual({ "0-1": true, "1-0": true });
    expect(calculateProgress(result, current.checked).done).toBe(10);
    toggle("1-0");
    expect(current.checked).toEqual({ "0-1": true, "1-0": false });
    expect(calculateProgress(result, current.checked).done).toBe(4);
  });

  test.each(["", "garbage", "0_Custom_after-work", "00-0", "0-00", "-1-0", "0--1", "0-1-extra", "0-0\n", "0.0-0", "99-0", "0-99", "9007199254740993-0", "__proto__", "constructor"])("invalid key %j is a safe no-op", key => {
    const previous = current;
    toggle(key);
    expect(current).toBe(previous);
    expect(syncProgressSync).not.toHaveBeenCalled();
  });

  test("missing plan is a safe no-op", () => {
    current.result = null;
    const previous = current;
    toggle("0-0");
    expect(current).toBe(previous);
    expect(syncProgressSync).not.toHaveBeenCalled();
  });
});
