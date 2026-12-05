import { afterAll, beforeEach, expect, mock, setSystemTime, test } from "bun:test";
import * as preactHooks from "preact/hooks";

let lang = "en";
let view = "times";
const hooks = {
  ...preactHooks,
  useState: (value: any) => [value === "times" ? view : typeof value === "function" ? value() : value, () => {}],
  useEffect: () => {},
  useRef: (value: any) => ({ current: value }),
  useCallback: (fn: any) => fn,
};
mock.module("react", () => ({ default: {}, ...hooks }));
mock.module("preact/hooks", () => hooks);
mock.module("../../../shared/context/KhatmineContext", () => ({
  useKhatmine: () => ({ state: { demoCity: "Jakarta" }, lang, updateState() {} }),
}));
const { PrayerPage } = await import("../PrayerPage");
function nodes(node: any): any[] {
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (!node || typeof node !== "object") return [];
  return [node, ...nodes(node.props?.children)];
}
function text(node: any): string {
  if (Array.isArray(node)) return node.map(text).join("");
  if (node == null || typeof node === "boolean") return "";
  return typeof node === "object" ? text(node.props?.children) : String(node);
}
function byClass(tree: any, name: string): any {
  return nodes(tree).find(n => n.props?.className?.split(" ").includes(name));
}
beforeEach(() => {
  lang = "en"; view = "times";
  setSystemTime(new Date("2026-11-09T06:00:00Z"));
});
afterAll(() => setSystemTime());

test("English countdown uses the same localized name as its highlighted row", () => {
  const tree = PrayerPage({});
  const nextRow = byClass(tree, "next");
  const rowName = text(byClass(nextRow, "pr-name"));
  const title = nodes(byClass(tree, "prayer-countdown")).find(n => n.type === "h2");
  expect(text(title)).toBe(rowName);
  expect(rowName).toBe("Asr");
});

test("Gregorian and Hijri date labels follow the selected city across UTC midnight", () => {
  setSystemTime(new Date("2026-11-09T18:00:00Z"));
  const tree = PrayerPage({});
  const dateText = text(byClass(tree, "prayer-date-trigger"));
  expect(dateText).toContain("Tuesday, November 10, 2026");
  const hijri = new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta",
  }).format(new Date());
  expect(dateText).toContain(hijri);
});

test("tomorrow Fajr keeps a localized tomorrow label and a positive countdown", () => {
  setSystemTime(new Date("2026-11-09T14:00:00Z"));
  const tree = PrayerPage({});
  expect(text(byClass(tree, "prayer-countdown"))).toContain("Fajr (Tomorrow)");
  expect(text(byClass(tree, "prayer-countdown"))).not.toContain("0 hours 0 min");
});

test("Qibla exposes simulation status before any click-based sensor permission", () => {
  view = "qibla";
  const tree = PrayerPage({});
  const status = nodes(tree).find(n => n.props?.role === "status");
  expect(text(status)).toContain("Simulation mode");
});

test("reminder preferences are explicitly a simulation rather than promised alerts", () => {
  const tree = PrayerPage({});
  expect(text(byClass(tree, "prayer-control"))).toContain("simulation only; no alerts");
  const lead = nodes(tree).find(n => n.props?.id === "notifyLead");
  expect(lead.props["aria-label"]).toBe("Reminder simulation lead time");
  expect(text(lead)).not.toContain("menit");
});
