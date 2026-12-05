import "../apps/api/src/index.ts";
import { resolve, extname } from "path";
import { existsSync } from "fs";

const DIST_DIR = resolve(import.meta.dir, "../apps/client/dist");

console.log("Serving Khatmine Client on http://0.0.0.0:4321 from", DIST_DIR);

Bun.serve({
  port: 4321,
  hostname: "0.0.0.0",
  async fetch(req) {
    const url = new URL(req.url);

    // Proxy API to Bun API if running on 4000
    if (url.pathname.startsWith("/api/") || url.pathname === "/healthz") {
      try {
        const targetUrl = new URL(url.pathname + url.search, "http://127.0.0.1:4000");
        return await fetch(targetUrl.toString(), {
          method: req.method,
          headers: req.headers,
          body: req.body,
        });
      } catch (e) {
        return Response.json({ error: "Backend API connecting...", detail: String(e) }, { status: 502 });
      }
    }

    // Static asset serving with path traversal protection
    let filePath = resolve(DIST_DIR, "." + url.pathname);
    if (!filePath.startsWith(DIST_DIR)) {
      return new Response("Forbidden", { status: 403 });
    }

    if (existsSync(filePath) && extname(filePath) !== "") {
      return new Response(Bun.file(filePath));
    }

    // SPA fallback
    const indexPath = resolve(DIST_DIR, "index.html");
    return new Response(Bun.file(indexPath), {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  },
});
