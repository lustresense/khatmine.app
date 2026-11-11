import { expect, mock, test } from "bun:test";
import * as scheduler from "../../shared/domain/khatam/scheduler";
const result = scheduler.buildKhatamSchedule({ total: "10", current: "0", mode: "days", days: "1", start: null, end: null, profile: "santri", custom: [] });
const events: string[] = [];
const navigations: string[] = [];
mock.module("../../shared/context/KhatmineContext", () => ({ useKhatmine: () => ({ state: { result, checked: {}, name: "Udin" }, lang: "id", updateState() {} }) }));
mock.module("react-router-dom", () => ({ useNavigate: () => (path: string) => navigations.push(path) }));
mock.module("../onboarding", () => scheduler);
Object.assign(globalThis, { window: { dispatchEvent: (event: Event) => events.push(event.type) } });
const { DashboardPage } = await import("./DashboardPage");
function nodes(node: any): any[] {
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (!node || typeof node !== "object") return [];
  return [node, ...nodes(node.props?.children)];
}
test("avatar opens quick settings without navigating or duplicate menu", () => {
  const header = nodes(DashboardPage({})).find(n => n.props?.className === "head-actions");
  const buttons = nodes(header).filter(n => n.type === "button");
  const avatar = buttons.find(n => n.props.className === "avatar");
  avatar.props.onClick();
  expect(events).toEqual(["khatmine:openSettingsDrawer"]);
  expect(navigations).toEqual([]);
  expect(buttons).toHaveLength(1);
  expect(avatar.props["aria-haspopup"]).toBe("dialog");
});
