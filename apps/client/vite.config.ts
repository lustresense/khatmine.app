import { defineConfig } from "vite";
import preact from "@preact/preset-vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [preact()],
  resolve: {
    alias: [
      { find: /^react$/, replacement: "preact/compat" },
      { find: /^react-dom$/, replacement: "preact/compat" },
      { find: /^react-dom\/client$/, replacement: "preact/compat" },
      { find: "@", replacement: fileURLToPath(new URL("./src", import.meta.url)) },
      { find: "@khatmine/domain", replacement: fileURLToPath(new URL("../../packages/domain/src/index.ts", import.meta.url)) },
    ],
  },
  server: { port: 4321 },
  build: { outDir: "dist", emptyOutDir: true },
});
