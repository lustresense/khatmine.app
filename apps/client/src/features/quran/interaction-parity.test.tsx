import { beforeEach, expect, mock, test } from "bun:test";
import { buildKhatamSchedule, calculateProgress } from "../../shared/domain/khatam/scheduler";

const result = buildKhatamSchedule({ total: "8", current: "0", mode: "range", days: "2",
  start: "2025-03-01T00:00:00.000Z", end: "2025-03-02T00:00:00.000Z",
  profile: "custom", custom: [{name: "Subuh", pages: 1}, {name: "Isya", pages: 1}] });
let state: any;
let route = "";
let effects: (() => unknown)[] = [];
let keyHandler: (e: any) => void;
let hooks: any[] = [];
let hookIndex = 0;
mock.module("../../shared/context/KhatmineContext", () => ({ useKhatmine: () => ({
  state, lang: "en", updateState: (patch: any) => { state = {...state, ...patch}; },
}) }));
mock.module("react-router-dom", () => ({useNavigate: () => (path: string) => {route = path;}}));
mock.module("react", () => ({ default: {},
  useState: (initial: any) => {
    const index = hookIndex++;
    if (!(index in hooks)) hooks[index] = typeof initial === "function" ? initial() : initial;
    return [hooks[index], (next: any) => { hooks[index] = typeof next === "function" ? next(hooks[index]) : next; }];
  },
  useRef: (initial: any) => ({current: initial}),
  useEffect: (effect: () => unknown) => { effects.push(effect); },
}));
const { QuranPage } = await import("./QuranPage");
const { ReaderPage } = await import("./ReaderPage");
function nodes(node: any): any[] {
  if (Array.isArray(node)) return node.flatMap(nodes);
  return node && typeof node === "object" ? [node, ...nodes(node.props?.children)] : [];
}
function byClass(tree: any, name: string) {
  return nodes(tree).filter(n => n.props?.className?.split(" ").includes(name));
}
function renderReader() { effects = []; hookIndex = 0; return ReaderPage({}); }
function finish() { byClass(renderReader(), "finish-page")[0].props.onClick(); }
beforeEach(() => {
  state = {result, checked: {}, readerPage: 1, bookmarkedPages: [7], selectedDay: 0};
  route = "";
  hooks = []; hookIndex = 0;
});
test.each([[1,5],[-1,1],[99,5],[1.9,5],["invalid",1],[undefined,1]])(
  "Books opens selected day %s at page %s", (selectedDay, page) => {
    state.selectedDay = selectedDay;
    const token = byClass(QuranPage({}), "page-token")[0];
    token.props.onClick();
    expect(state.readerPage).toBe(page);
    expect(route).toBe("/reader");
  });
test("Books without a plan starts at page one", () => {
  state.result = null;
  byClass(QuranPage({}), "page-token")[0].props.onClick();
  expect(state.readerPage).toBe(1);
});


test.each(["Reading settings", "Jump to page"])("%s opens a body portal and dismisses", (label) => {
  const originalDocument = globalThis.document;
  const body = {} as HTMLElement;
  Object.defineProperty(globalThis, "document", { configurable: true, writable: true, value: {body} });
  try {
    const tree = renderReader();
    nodes(tree).find(n => n.props?.["aria-label"] === label).props.onClick();
    const opened = renderReader();
    const portal = nodes(opened).find(n => n.containerInfo === body);
    expect(portal).toBeDefined();
    expect(byClass(opened, "backdrop")).toHaveLength(0);
    const backdrop: any = Object.values(portal.props).find((value: any) => value?.props?.className === "backdrop");
    expect(backdrop.props.className).toBe("backdrop");
    expect(nodes(backdrop).some(n => n.props?.role === "dialog")).toBe(true);
    backdrop.props.onClick();
    expect(nodes(renderReader()).some(n => n.containerInfo === body)).toBe(false);
  } finally {
    Object.defineProperty(globalThis, "document", { configurable: true, writable: true, value: originalDocument });
  }
});


test("reader binds the bundled mushaf font to verses and Arabic headings", async () => {
  const css = Bun.file(new URL("./reader.css", import.meta.url));
  expect(await css.exists()).toBe(true);
  const styles = await css.text();
  expect(styles).toContain(".reader-stage .reader-paper .ayahs");
  expect(styles).toContain(".reader-stage .reader-paper .bismillah");
  expect(styles).toContain(".reader-stage .reader-paper h2");
  expect(styles).toMatch(/font-family:\s*["']AmiriQuran["']/);
  expect(await Bun.file(new URL("../../../public/fonts/AmiriQuran.ttf", import.meta.url)).exists()).toBe(true);
});
