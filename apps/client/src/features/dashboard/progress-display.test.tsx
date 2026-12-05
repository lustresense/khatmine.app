import { describe, expect, mock, test } from "bun:test";
import * as scheduler from "../../shared/domain/khatam/scheduler";
import type { CheckedMap } from "../../shared/types";

const result = scheduler.buildKhatamSchedule({
  total: "10", current: "0", mode: "range", days: "1",
  start: "2025-03-01T00:00:00.000Z", end: "2025-03-01T00:00:00.000Z",
  profile: "custom", custom: [{ name: "Subuh", pages: 3 }, { name: "Isya", pages: 2 }],
});
let state = { result, checked: {} as CheckedMap, name: "Test", demoCity: "Jakarta" };
// Exercise real page JSX; isolate providers, navigation and hook lifecycle only.
mock.module("../../shared/context/KhatmineContext", () => ({
  useKhatmine: () => ({ state, lang: "en", updateState() {}, toggleSession() {} }),
}));
mock.module("react-router-dom", () => ({ useNavigate: () => () => {} }));
mock.module("../onboarding", () => scheduler);
mock.module("react", () => ({
  default: {},
  useState: (initial: unknown) => [initial === false ? true : initial, () => {}],
}));
const { DashboardPage } = await import("./DashboardPage");
const { SchedulePage } = await import("../schedule/SchedulePage");

type Node = { props?: Record<string, any> };
function nodes(node: any): Node[] {
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (!node || typeof node !== "object") return [];
  return [node, ...nodes(node.props?.children)];
}
function text(node: any): string {
  if (Array.isArray(node)) return node.map(text).join("");
  if (node == null || typeof node === "boolean") return "";
  return typeof node === "object" ? text(node.props?.children) : String(node);
}
function byClass(tree: any, name: string): Node[] {
  return nodes(tree).filter(n => n.props?.className?.split(" ").includes(name));
}

describe("Dashboard and Schedule progress display parity", () => {
  test("legacy-only completion reaches daily displays, totals, activity and session state", () => {
    state = { ...state, result, checked: { "0_Subuh": true } };
    const dashboard = DashboardPage({});
    const schedule = SchedulePage({});
    expect(text(byClass(dashboard, "progress-ring")[0])).toBe("6/10");
    expect(text(byClass(dashboard, "stat")[0])).toBe("6Pages done");
    expect(byClass(dashboard, "journey-step")[0].props?.className).toContain("progress");
    expect(nodes(dashboard).some(n => n.props?.["aria-label"] === "Day 1: 6 pages")).toBe(true);
    expect(nodes(schedule).find(n => n.props?.role === "progressbar")?.props?.["aria-valuenow"]).toBe(6);
    expect(byClass(schedule, "session-row")[0].props?.className).toContain("is-done");
    expect(byClass(schedule, "day-choice")[0].props?.className).toContain("progress");
    expect(byClass(schedule, "calendar-cell")[0].props?.className).toContain("progress");
  });

  test.each([
    ["dash-only", { "0-0": true }, 6, [true, false]],
    ["both formats count once", { "0-0": true, "0_Subuh": true }, 6, [true, false]],
    ["explicit false overrides legacy true", { "0-0": false, "0_Subuh": true }, 0, [false, false]],
    ["explicit true overrides legacy false", { "0-0": true, "0_Subuh": false }, 6, [true, false]],
    ["mixed formats complete the day", { "0-0": true, "0_Isya": true }, 10, [true, true]],
    ["missing keys stay incomplete", {}, 0, [false, false]],
    ["unrelated and noncanonical keys ignored", { "99-0": true, "0_Unknown": true, "00-0": true }, 0, [false, false]],
  ] as [string, CheckedMap, number, boolean[]][])("%s", (_name, checked, done, sessions) => {
    state = { ...state, result, checked };
    const dashboard = DashboardPage({});
    const schedule = SchedulePage({});
    const progress = scheduler.calculateProgress(result, checked);
    expect(progress.done).toBe(done);
    expect(text(byClass(dashboard, "stat")[0])).toBe(`${done}Pages done`);
    expect(text(byClass(dashboard, "pill")[0])).toBe(`${progress.pct}%`);
    expect(text(byClass(dashboard, "hero-text")[0])).toContain(done === 10 ? "Today’s reading is complete." : `${10 - done} pages remaining`);
    expect(nodes(dashboard).some(n => n.props?.["aria-label"] === `Day 1: ${done} pages`)).toBe(true);
    expect(nodes(schedule).find(n => n.props?.role === "progressbar")?.props?.["aria-valuenow"]).toBe(done);
    expect(text(byClass(schedule, "pill")[0])).toBe(`${done}/10`);
    const status = done === 10 ? "complete" : done > 0 ? "progress" : "";
    expect(byClass(dashboard, "journey-step")[0].props?.className).toBe(`journey-step ${status}`);
    expect(byClass(schedule, "day-choice")[0].props?.className).toBe(`day-choice ${status}`);
    expect(byClass(schedule, "calendar-cell")[0].props?.className).toBe(`calendar-cell ${status} is-today`);
    expect(byClass(schedule, "session-row").map(n => n.props?.className.includes("is-done"))).toEqual(sessions);
  });

  test("zero-page sessions remain complete even with explicit false", () => {
    state = { ...state, result: { ...result, schedule: [{ ...result.schedule[0], dp: 0, sessions: [{ name: "Subuh", pages: 0 }] }] }, checked: { "0-0": false } };
    const dashboard = DashboardPage({});
    const schedule = SchedulePage({});
    expect(text(byClass(dashboard, "stat")[0])).toBe("0Pages done");
    expect(byClass(dashboard, "journey-step")[0].props?.className).toContain("complete");
    expect(byClass(schedule, "session-row")[0].props?.className).toContain("is-done");
    expect(nodes(schedule).find(n => n.props?.role === "progressbar")?.props?.["aria-valuenow"]).toBe(0);
  });
});
