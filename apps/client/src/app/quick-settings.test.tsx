import { expect, mock, test } from "bun:test";
let theme = "auto", lang = "id", closed = 0;
const navigations: string[] = [];
const storage = new Map<string, string>();
mock.module("react", () => ({ default: {}, useRef: () => ({ current: null }), useEffect() {}, useLayoutEffect() {}, useState: (initial: any) => [typeof initial === "function" ? initial() : initial, () => {}] }));
mock.module("react-router-dom", () => ({ useNavigate: () => (path: string) => navigations.push(path) }));
mock.module("../shared/context/KhatmineContext", () => ({ useKhatmine: () => ({ state: { name: "" }, theme, lang, setTheme: (value: string) => { theme = value; }, setLang: (value: string) => { lang = value; } }) }));
Object.assign(globalThis, { localStorage: { getItem: (key: string) => storage.get(key), setItem: (key: string, value: string) => storage.set(key, value) } });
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
test("quick drawer renders profile, changes preferences and closes into account", async () => {
  expect(await Bun.file(import.meta.dir + "/QuickSettingsDrawer.tsx").exists()).toBe(true);
  const { QuickSettingsDrawer } = await import("./QuickSettingsDrawer");
  const render = () => QuickSettingsDrawer({ onClose: () => { closed++; } });
  const tree = render();
  expect(text(tree)).toContain("Pengaturan Cepat");
  expect(text(tree)).toContain("Udin");
  expect(text(tree)).toContain("Akun Demo / Tamu");
  const support = nodes(tree).find(n => n.type === "a" && n.props?.href === "https://trakteer.id/khatmine/tip");
  const moreSettings = nodes(tree).find(n => n.type === "button" && text(n).includes("Pengaturan lebih lanjut"));
  expect(support).toBeDefined();
  expect(support.props.target).toBe("_blank");
  expect(support.props.rel).toBe("noopener noreferrer");
  expect(text(support)).toContain("Sedekah kolak");
  expect(nodes(tree).indexOf(support)).toBeLessThan(nodes(tree).indexOf(moreSettings));
  expect(nodes(support).some(n => n.type?.name === "Icon" && n.props.name === "coffee")).toBe(true);
  expect(nodes(tree).some(n => n.props?.role === "dialog" && n.props["aria-modal"] === "true")).toBe(true);
  for (const [label, value] of [["Gelap", "dark"], ["Terang", "light"], ["Otomatis", "auto"]]) {
    nodes(render()).find(n => n.type === "button" && text(n) === label).props.onClick();
    expect(theme).toBe(value);
    expect(nodes(render()).find(n => n.type === "button" && text(n) === label).props["aria-pressed"]).toBe(true);
  }
  nodes(render()).find(n => n.type === "button" && text(n) === "EN").props.onClick();
  expect(lang).toBe("en");
  expect(text(render())).toContain("Quick Settings");
  expect(nodes(render()).find(n => n.type === "a" && n.props?.href === "https://trakteer.id/khatmine/tip")).toBeDefined();
  expect(text(nodes(render()).find(n => n.type === "a" && n.props?.href === "https://trakteer.id/khatmine/tip"))).toContain("Buy us a kolak");
  nodes(render()).find(n => n.type === "button" && text(n) === "ID").props.onClick();
  expect(lang).toBe("id");
  const toggle = () => nodes(render()).find(n => n.props?.role === "switch");
  expect(toggle().props["aria-checked"]).toBe(false);
  toggle().props.onClick();
  expect(storage.get("khatmine-prayer-notifications")).toBe("true");
  expect(toggle().props["aria-checked"]).toBe(true);
  toggle().props.onClick();
  expect(storage.get("khatmine-prayer-notifications")).toBe("false");
  nodes(render()).find(n => n.type === "button" && text(n).includes("Pengaturan lebih lanjut")).props.onClick();
  expect(navigations).toEqual(["/account"]);
  expect(closed).toBe(1);
});
