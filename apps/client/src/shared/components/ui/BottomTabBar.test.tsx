import { expect, mock, test } from "bun:test";

let pathname = "/prayer";
let lang = "id";
const styles = { bottomNav: "bottom-nav-test", navItem: "nav-item-test" };
mock.module("react", () => ({ default: {} }));
mock.module("react-router-dom", () => ({
  Link: (props: any) => ({ type: "a", props }),
  useLocation: () => ({ pathname }),
}));
mock.module("../../context/KhatmineContext", () => ({ useKhatmine: () => ({ lang }) }));
mock.module("./Icon", () => ({ Icon: (props: any) => ({ type: "svg", props }) }));
mock.module("./BottomTabBar.module.css", () => ({ default: styles }));
const { BottomTabBar } = await import("./BottomTabBar");

function flatten(node: any): any[] {
  if (Array.isArray(node)) return node.flatMap(flatten);
  if (!node || typeof node !== "object") return [];
  return [node, ...flatten(node.props?.children)];
}

test("renders fixed dock navigation with one active route and all four destinations", () => {
  pathname = "/prayer";
  lang = "id";
  const tree = BottomTabBar({});
  const nodes = flatten(tree);
  const nav = nodes.find(node => node.type === "nav");
  const links = nodes.filter(node => node.props && "to" in node.props);
  expect(nav.props.className).toBe(styles.bottomNav);
  expect(nav.props["aria-label"]).toBe("Navigasi utama");
  expect(links.map(link => link.props.to)).toEqual(["/dashboard", "/schedule", "/reader", "/prayer"]);
  expect(links.filter(link => link.props["aria-current"] === "page")).toHaveLength(1);
  expect(links.at(-1).props["aria-current"]).toBe("page");
});

test("localizes accessible navigation labels in English", () => {
  pathname = "/reader/2";
  lang = "en";
  const links = flatten(BottomTabBar({})).filter(node => node.props && "to" in node.props);
  expect(links.map(link => link.props["aria-label"])).toEqual(["Home", "Schedule", "Books", "Prayer"]);
  expect(links[2].props["aria-current"]).toBe("page");
});
