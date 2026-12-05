import { mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dir, "..");
const CLIENT_SRC = resolve(ROOT, "apps/client/src");
const CLIENT_PUBLIC = resolve(ROOT, "apps/client/public");
const DOMAIN_ENTRY = resolve(ROOT, "packages/domain/src/index.ts");
const OUT_DIR = resolve(ROOT, "html");
const STAGING = "/tmp/khatmine-mpa-staging";

const PAGES = [
  { name: "dashboard", title: "Khatmine - Beranda", importPath: `${CLIENT_SRC}/features/dashboard`, symbol: "DashboardPage" },
  { name: "schedule", title: "Khatmine - Jadwal", importPath: `${CLIENT_SRC}/features/schedule`, symbol: "SchedulePage" },
  { name: "kitab", title: "Khatmine - Kitab", importPath: `${CLIENT_SRC}/features/quran`, symbol: "KitabPage" },
  { name: "quran", title: "Khatmine - Mushaf", importPath: `${CLIENT_SRC}/features/quran`, symbol: "MushafPage" },
  { name: "prayer", title: "Khatmine - Salat", importPath: `${CLIENT_SRC}/features/prayer`, symbol: "PrayerPage" },
  { name: "account", title: "Khatmine - Akun", importPath: `${CLIENT_SRC}/features/account`, symbol: "AccountPage" },
  { name: "posisi", title: "Khatmine - Posisi", importPath: `${CLIENT_SRC}/features/onboarding`, symbol: "PosisiStep" },
  { name: "target", title: "Khatmine - Target", importPath: `${CLIENT_SRC}/features/onboarding`, symbol: "TargetStep" },
  { name: "jadwal", title: "Khatmine - Jadwal Target", importPath: `${CLIENT_SRC}/features/onboarding`, symbol: "JadwalStep" },
];

rmSync(STAGING, { recursive: true, force: true });
mkdirSync(STAGING, { recursive: true });
symlinkSync(`${ROOT}/node_modules`, `${STAGING}/node_modules`, "dir");

writeFileSync(
  `${STAGING}/mpa-router.tsx`,
  `import React, { useEffect } from "react";

export function routeToHtml(to: string): string {
  if (!to || /^https?:\\/\\//i.test(to) || to.startsWith("mailto:") || to.startsWith("tel:")) {
    return to;
  }
  const match = to.match(/^([^?#]*)(.*)$/);
  const rawPath = (match?.[1] || "/dashboard").trim();
  const suffix = match?.[2] || "";
  const clean = rawPath.replace(/^\\/+|\\/+$/g, "");
  const page = !clean || clean === "index" ? "dashboard" : clean.startsWith("reader") ? "quran" : clean;
  return "./" + page + ".html" + suffix;
}

export function useLocation() {
  const raw = typeof window !== "undefined" ? window.location.pathname : "/dashboard.html";
  const base = raw.split("/").pop() || "dashboard.html";
  const name = base.replace(/\\.html$/i, "") || "dashboard";
  const pathname = name === "index" ? "/dashboard" : name === "reader" ? "/quran" : "/" + name;
  return {
    pathname,
    search: typeof window !== "undefined" ? window.location.search : "",
    hash: typeof window !== "undefined" ? window.location.hash : "",
    state: null,
    key: "mpa",
  };
}

export function useNavigate() {
  return (to: string | number, opts?: { replace?: boolean }) => {
    if (typeof to === "number") {
      window.history.go(to);
      return;
    }
    const href = routeToHtml(to);
    if (opts?.replace) window.location.replace(href);
    else window.location.assign(href);
  };
}

export function Link({
  to,
  replace,
  children,
  ...rest
}: {
  to: string;
  replace?: boolean;
  children?: React.ReactNode;
  [key: string]: unknown;
}) {
  const href = routeToHtml(to);
  const handleClick = (event: MouseEvent) => {
    if (typeof rest.onClick === "function") {
      (rest.onClick as (e: MouseEvent) => void)(event);
    }
    if (replace && !event.defaultPrevented) {
      event.preventDefault();
      window.location.replace(href);
    }
  };
  return (
    <a href={href} {...rest} onClick={handleClick as unknown as React.MouseEventHandler<HTMLAnchorElement>}>
      {children}
    </a>
  );
}

export function Navigate({ to }: { to: string; replace?: boolean }) {
  useEffect(() => {
    window.location.replace(routeToHtml(to));
  }, [to]);
  return null;
}

export function BrowserRouter({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}

export function Routes({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}

export function Route({ element }: { path?: string; element?: React.ReactNode }) {
  return <>{element ?? null}</>;
}
`,
  "utf8",
);

writeFileSync(
  `${STAGING}/MpaShell.tsx`,
  `import "${CLIENT_SRC}/shared/styles/tokens.css";
import React, { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { BottomTabBar, Toast, useKhatmine } from "${CLIENT_SRC}/shared";
import { AppProviders } from "${CLIENT_SRC}/app/providers";
import { QuickSettingsDrawer } from "${CLIENT_SRC}/app/QuickSettingsDrawer";

function MpaInner({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { toastMessage } = useKhatmine();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  const isReader = pathname === "/quran" || pathname.startsWith("/reader");
  const isProfile = pathname === "/account";

  useLayoutEffect(() => {
    document.body.classList.toggle("reader-mode", isReader);
    document.body.classList.toggle("profile-mode", isProfile);
    return () => {
      document.body.classList.remove("reader-mode");
      document.body.classList.remove("profile-mode");
    };
  }, [isReader, isProfile]);

  useLayoutEffect(() => {
    if (isReader) return;
    const root = document.documentElement;
    const meta = document.querySelector<HTMLMetaElement>(\x27meta[name="theme-color"]\x27);
    if (!meta) return;
    const syncThemeColor = () => {
      const canvas = getComputedStyle(root).getPropertyValue("--bg-app").trim();
      if (canvas) meta.content = canvas;
    };
    syncThemeColor();
    const observer = new MutationObserver(syncThemeColor);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, [isReader]);

  useEffect(() => {
    const handleOpen = () => setSettingsOpen(true);
    window.addEventListener("khatmine:openSettingsDrawer", handleOpen);
    window.addEventListener("khatmine:openSidebar", handleOpen);
    return () => {
      window.removeEventListener("khatmine:openSettingsDrawer", handleOpen);
      window.removeEventListener("khatmine:openSidebar", handleOpen);
    };
  }, []);

  return (
    <>
      <main id="app" className="app-shell">
        {children}
      </main>
      {!isReader && !pathname.startsWith("/posisi") && !pathname.startsWith("/target") && !pathname.startsWith("/jadwal") && <BottomTabBar />}
      {settingsOpen && <QuickSettingsDrawer onClose={closeSettings} />}
      <Toast message={toastMessage} />
    </>
  );
}

export function MpaShell({ children }: { children: React.ReactNode }) {
  return (
    <AppProviders>
      <MpaInner>{children}</MpaInner>
    </AppProviders>
  );
}
`,
  "utf8",
);

const inputs: Record<string, string> = {};
for (const page of PAGES) {
  const htmlPath = `${STAGING}/${page.name}.html`;
  const entryPath = `${STAGING}/entry-${page.name}.tsx`;
  inputs[page.name] = htmlPath;

  writeFileSync(
    htmlPath,
    `<!doctype html><html lang="id"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><meta name="theme-color" content="#f8f6f0"/><title>${page.title}</title></head><body><div id="root"></div><script type="module" src="./entry-${page.name}.tsx"></script></body></html>\n`,
    "utf8",
  );

  writeFileSync(
    entryPath,
    `import { render } from "preact";
import { ${page.symbol} } from "${page.importPath}";
import { MpaShell } from "./MpaShell";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");
render(
  <MpaShell>
    <${page.symbol} />
  </MpaShell>,
  root,
);
`,
    "utf8",
  );
}

writeFileSync(
  `${STAGING}/vite.config.mpa.mjs`,
  `import { defineConfig } from "${ROOT}/node_modules/vite/dist/node/index.js";
import preact from "${ROOT}/node_modules/@preact/preset-vite/dist/esm/index.mjs";

const relativeFontsPlugin = {
  name: "khatmine-relative-fonts",
  transform(code, id) {
    if (id.endsWith("tokens.css")) {
      return {
        code: code.replaceAll("url(\x27/fonts/", "url(\x27../fonts/").replaceAll(\x27url("/fonts/\x27, \x27url("../fonts/\x27),
        map: null,
      };
    }
    return null;
  },
};

export default defineConfig({
  root: "${STAGING}",
  publicDir: "${CLIENT_PUBLIC}",
  base: "./",
  plugins: [preact(), relativeFontsPlugin],
  resolve: {
    alias: [
      { find: /^react$/, replacement: "${ROOT}/node_modules/preact/compat/dist/compat.mjs" },
      { find: /^react-dom$/, replacement: "${ROOT}/node_modules/preact/compat/dist/compat.mjs" },
      { find: /^react-dom\\/client$/, replacement: "${ROOT}/node_modules/preact/compat/dist/compat.mjs" },
      { find: /^react\\/jsx-runtime$/, replacement: "${ROOT}/node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs" },
      { find: /^react-router-dom$/, replacement: "${STAGING}/mpa-router.tsx" },
      { find: "@", replacement: "${CLIENT_SRC}" },
      { find: "@khatmine/domain", replacement: "${DOMAIN_ENTRY}" },
    ],
  },
  build: {
    outDir: "${OUT_DIR}",
    emptyOutDir: true,
    rollupOptions: {
      input: ${JSON.stringify(inputs, null, 2)},
    },
  },
});
`,
  "utf8",
);

const proc = Bun.spawnSync(["npx", "vite", "build", "--config", `${STAGING}/vite.config.mpa.mjs`], {
  cwd: ROOT,
  stdout: "inherit",
  stderr: "inherit",
});
if (proc.exitCode !== 0) {
  process.exit(proc.exitCode);
}

writeFileSync(
  `${OUT_DIR}/index.html`,
  `<!doctype html><html lang="id"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><meta http-equiv="refresh" content="0; url=./dashboard.html"/><title>Khatmine</title><script>location.replace("./dashboard.html");</script></head><body><p>Mengalihkan ke <a href="./dashboard.html">Beranda Khatmine</a>...</p></body></html>\n`,
  "utf8",
);

writeFileSync(
  `${OUT_DIR}/reader.html`,
  `<!doctype html><html lang="id"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><meta http-equiv="refresh" content="0; url=./quran.html"/><title>Khatmine - Mushaf</title><script>location.replace("./quran.html");</script></head><body><p>Mengalihkan ke <a href="./quran.html">Mushaf Khatmine</a>...</p></body></html>\n`,
  "utf8",
);

rmSync(STAGING, { recursive: true, force: true });
console.log("Built multi-page HTML folder at", OUT_DIR);
