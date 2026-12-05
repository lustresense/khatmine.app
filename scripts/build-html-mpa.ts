import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "vite";
import preact from "@preact/preset-vite";

const ROOT = resolve(import.meta.dir, "..");
const CLIENT_SRC = resolve(ROOT, "apps/client/src");
const CLIENT_PUBLIC = resolve(ROOT, "apps/client/public");
const DOMAIN_ENTRY = resolve(ROOT, "packages/domain/src/index.ts");
const CHAPTERS_JSON = resolve(ROOT, "data/github/quran-json/data/tanzil/chapters.json");
const QURAN_JSON = resolve(ROOT, "data/github/quran-json/data/kemenag/quran.json");
function resolveTargetVersion(): string {
  const idx = process.argv.indexOf("--version");
  if (idx >= 0 && process.argv[idx + 1]) {
    const v = process.argv[idx + 1].trim();
    if (!/^v\d+\.\d+\.\d+$/.test(v)) {
      throw new Error(`Invalid --version "${v}"; expected vMAJOR.MINOR.PATCH`);
    }
    return v;
  }
  const protoDir = resolve(ROOT, "prototypes");
  if (existsSync(protoDir)) {
    const versions = readdirSync(protoDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && /^v\d+\.\d+\.\d+$/.test(d.name))
      .map((d) => d.name)
      .sort((a, b) => {
        const pa = a.slice(1).split(".").map(Number);
        const pb = b.slice(1).split(".").map(Number);
        return (pa[0] - pb[0]) || (pa[1] - pb[1]) || (pa[2] - pb[2]);
      });
    if (versions.length > 0) return versions[versions.length - 1];
  }
  return "v0.0.1";
}
const TARGET_VERSION = resolveTargetVersion();
const OUT_DIR = resolve(ROOT, "prototypes", TARGET_VERSION);
const STAGING = "/tmp/khatmine-mpa-staging";

const PAGES = [
  { name: "dashboard", title: "Khatmine", importPath: `${CLIENT_SRC}/features/dashboard`, symbol: "DashboardPage", needsQuranData: false },
  { name: "schedule", title: "Khatmine - Jadwal", importPath: `${CLIENT_SRC}/features/schedule`, symbol: "SchedulePage", needsQuranData: false },
  { name: "kitab", title: "Khatmine - Kitab", importPath: `${CLIENT_SRC}/features/quran`, symbol: "KitabPage", needsQuranData: true },
  { name: "quran", title: "Khatmine - Mushaf", importPath: `${CLIENT_SRC}/features/quran`, symbol: "MushafPage", needsQuranData: true },
  { name: "prayer", title: "Khatmine - Salat", importPath: `${CLIENT_SRC}/features/prayer`, symbol: "PrayerPage", needsQuranData: false },
  { name: "account", title: "Khatmine - Akun", importPath: `${CLIENT_SRC}/features/account`, symbol: "AccountPage", needsQuranData: false },
  { name: "posisi", title: "Khatmine - Posisi", importPath: `${CLIENT_SRC}/features/onboarding`, symbol: "PosisiStep", needsQuranData: false },
  { name: "target", title: "Khatmine - Target", importPath: `${CLIENT_SRC}/features/onboarding`, symbol: "TargetStep", needsQuranData: false },
  { name: "jadwal", title: "Khatmine - Jadwal Target", importPath: `${CLIENT_SRC}/features/onboarding`, symbol: "JadwalStep", needsQuranData: false },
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

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(`${OUT_DIR}/assets`, { recursive: true });
cpSync(`${CLIENT_PUBLIC}/fonts`, `${OUT_DIR}/fonts`, { recursive: true });

// Emit shared classic script for Quran data (loaded only by kitab.html & quran.html)
const chaptersRaw = readFileSync(CHAPTERS_JSON, "utf8").trim();
const quranRaw = readFileSync(QURAN_JSON, "utf8").trim();
writeFileSync(
  `${OUT_DIR}/assets/quran-data.js`,
  `window.__KHATMINE_CHAPTERS__=${chaptersRaw};window.__KHATMINE_QURAN__=${quranRaw};\n`,
  "utf8",
);

const mpaPlugin = {
  name: "khatmine-mpa-classic",
  enforce: "pre" as const,
  resolveId(source: string) {
    if (source.endsWith("tanzil/chapters.json")) return "\0khatmine-chapters.js";
    if (source.endsWith("kemenag/quran.json")) return "\0khatmine-quran.js";
    return null;
  },
  load(id: string) {
    if (id === "\0khatmine-chapters.js") {
      return "export default (typeof window !== \"undefined\" ? window.__KHATMINE_CHAPTERS__ : {});";
    }
    if (id === "\0khatmine-quran.js") {
      return "export default (typeof window !== \"undefined\" ? window.__KHATMINE_QURAN__ : {});";
    }
    return null;
  },
  transform(code: string, id: string) {
    if (id.endsWith("tokens.css")) {
      return {
        code: code.replace(/url\((["\x27]?)\/fonts\//g, "url($1../fonts/"),
        map: null,
      };
    }
    return null;
  },
};

for (const page of PAGES) {
  const entryPath = `${STAGING}/entry-${page.name}.tsx`;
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

  const pageOut = `${STAGING}/out-${page.name}`;
  await build({
    configFile: false,
    logLevel: "warn",
    root: STAGING,
    publicDir: false,
    base: "./",
    plugins: [preact(), mpaPlugin],
    resolve: {
      alias: [
        { find: /^react$/, replacement: `${ROOT}/node_modules/preact/compat/dist/compat.mjs` },
        { find: /^react-dom$/, replacement: `${ROOT}/node_modules/preact/compat/dist/compat.mjs` },
        { find: /^react-dom\/client$/, replacement: `${ROOT}/node_modules/preact/compat/dist/compat.mjs` },
        { find: /^react\/jsx-runtime$/, replacement: `${ROOT}/node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs` },
        { find: /^react-router-dom$/, replacement: `${STAGING}/mpa-router.tsx` },
        { find: "@", replacement: CLIENT_SRC },
        { find: "@khatmine/domain", replacement: DOMAIN_ENTRY },
      ],
    },
    build: {
      outDir: pageOut,
      emptyOutDir: true,
      cssCodeSplit: false,
      assetsInlineLimit: 0,
      lib: {
        entry: entryPath,
        name: `KhatminePage_${page.name}`,
        formats: ["iife"],
        fileName: () => `${page.name}.js`,
        cssFileName: page.name,
      },
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
          assetFileNames: `${page.name}[extname]`,
        },
      },
    },
  });

  cpSync(`${pageOut}/${page.name}.js`, `${OUT_DIR}/assets/${page.name}.js`);
  const cssFile = `${pageOut}/${page.name}.css`;
  let cssTag = "";
  try {
    cpSync(cssFile, `${OUT_DIR}/assets/${page.name}.css`);
    cssTag = `<link rel="stylesheet" href="./assets/${page.name}.css"/>`;
  } catch {}

  const quranTag = `<script defer src="./assets/quran-data.js"></script>`;
  writeFileSync(
    `${OUT_DIR}/${page.name}.html`,
    `<!doctype html><html lang="id"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><meta name="theme-color" content="#f8f6f0"/><title>${page.title}</title>${cssTag}${quranTag}<script defer src="./assets/${page.name}.js"></script></head><body><div id="root"></div></body></html>\n`,
    "utf8",
  );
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
console.log("Built file://-ready classic IIFE multi-page HTML folder at", OUT_DIR);
