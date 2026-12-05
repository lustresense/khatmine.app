import { describe, expect, mock, test } from "bun:test";
import * as scheduler from "../onboarding";

let updates: any[] = [];
const result = scheduler.buildKhatamSchedule({
  total: "10", current: "0", mode: "range", days: "3",
  start: "2025-03-01T00:00:00.000Z", end: "2025-03-03T00:00:00.000Z",
  profile: "custom", custom: [{ name: "Subuh", pages: 3 }],
});
let selectedDay = 0;
mock.module("../../shared/context/KhatmineContext", () => ({
  useKhatmine: () => ({ state: { result, checked: {}, selectedDay }, lang: "en", updateState: (v: any) => updates.push(v), toggleSession() {} }),
}));
mock.module("react-router-dom", () => ({ useNavigate: () => () => {} }));
mock.module("react", () => ({ default: {}, useState: (initial: any) => [initial, () => {}] }));
const { SchedulePage } = await import("./SchedulePage");
type Node = { props?: Record<string, any> };
function nodes(node: any): Node[] {
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (!node || typeof node !== "object") return [];
  return [node, ...nodes(node.props?.children)];
}

describe("schedule three-segment pagination", () => {
  test("arrows change selected day and center opens calendar", () => {
    updates = [];
    const tree = SchedulePage({});
    const nav = nodes(tree).find(n => n.props?.className === "schedule-pagination");
    expect(nav?.props?.["aria-label"]).toBe("Schedule navigation");
    const buttons = nodes(nav?.props?.children).filter(n => n.props?.type === "button");
    expect(buttons).toHaveLength(3);
    expect(buttons[0].props["aria-label"]).toBe("Previous day");
    expect(buttons[0].props.disabled).toBe(true);
    expect(buttons[2].props["aria-label"]).toBe("Next day");
    buttons[2].props.onClick();
    expect(updates).toEqual([{ selectedDay: 1 }]);
    expect(typeof buttons[1].props.onClick).toBe("function");
  });
});
