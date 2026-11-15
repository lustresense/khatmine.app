import { resolve, extname, sep } from "node:path";
import { existsSync } from "node:fs";

const dist = resolve(import.meta.dir, "../apps/site/dist");
const port = Number(process.env.SITE_PORT || 4322);
if (!existsSync(resolve(dist, "index.html"))) {
  throw new Error("Site build missing. Run: bun run build:site");
}
Bun.serve({
  port,
  hostname: process.env.SITE_HOST || "127.0.0.1",
  async fetch(req) {
    const url = new URL(req.url);
    if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
    let decoded: string;
    try { decoded = decodeURIComponent(url.pathname); }
    catch { return new Response("Bad Request", {status: 400}); }
    if (decoded.includes("\0") || decoded.includes("\\")) return new Response("Bad Request", {status: 400});
    const target = resolve(dist, "." + decoded);
    if (target !== dist && !target.startsWith(dist + sep)) return new Response("Forbidden", { status: 403 });
    const asset = existsSync(target) && extname(target) ? target : (decoded === "/" ? resolve(dist, "index.html") : null);
    if (!asset || !existsSync(asset)) return new Response("Not Found", {status: 404});
    const file = Bun.file(asset);
    const headers = new Headers();
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("X-Frame-Options", "DENY");
    headers.set("Content-Type", file.type || "application/octet-stream");
    headers.set("Cache-Control", asset.endsWith(".html") ? "no-cache" : "public, max-age=3600");
    return new Response(req.method === "HEAD" ? null : file, {headers});
  }
});
console.log(`Public Khatmine site serving on port ${port}`);
