import { createHmac } from "node:crypto";

const ALLOWED_METHODS = new Set(["GET", "POST", "OPTIONS"]);

function getAppsScriptUrl() {
  const rawUrl = process.env.APPS_SCRIPT_URL || process.env.VITE_APPS_SCRIPT_URL;
  if (!rawUrl) {
    throw new Error("APPS_SCRIPT_URL is not configured");
  }

  const url = new URL(rawUrl);
  if (url.protocol !== "https:" || url.hostname !== "script.google.com") {
    throw new Error("APPS_SCRIPT_URL must be a script.google.com HTTPS URL");
  }
  return url;
}

function buildTargetUrl(req) {
  const target = getAppsScriptUrl();
  const requestUrl = new URL(req.url || "", "https://khatmine.local");

  requestUrl.searchParams.forEach((value, key) => {
    target.searchParams.append(key, value);
  });

  return target;
}

function signUid(uid) {
  const secret = process.env.SECRET_KEY || process.env.VITE_SECRET_KEY;
  if (!secret || !uid) return "";
  return createHmac("sha256", secret).update(uid).digest("hex").slice(0, 32);
}

async function readRequestBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body === "string") return req.body;
    if (Buffer.isBuffer(req.body)) return req.body.toString("utf8");
    return JSON.stringify(req.body);
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function buildUpstreamBody(req) {
  const rawBody = await readRequestBody(req);
  if (!rawBody) return "";

  let parsed;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return rawBody;
  }

  if (parsed.action !== "getCatalog" && !parsed.signature) {
    const signature = signUid(parsed.uid);
    if (signature) parsed.signature = signature;
  }

  return JSON.stringify(parsed);
}

function statusFromBody(httpStatus, text) {
  try {
    const json = JSON.parse(text);
    const status = Number(json.status);
    if (Number.isInteger(status) && status >= 100 && status <= 599) {
      return status;
    }
  } catch {
    // Keep the upstream HTTP status for non-JSON responses.
  }
  return httpStatus;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Vary", "Origin");

  if (!ALLOWED_METHODS.has(req.method)) {
    res.setHeader("Allow", "GET, POST, OPTIONS");
    return res.status(405).json({ status: 405, error: "Method not allowed" });
  }

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  try {
    const targetUrl = buildTargetUrl(req);
    const fetchOptions = {
      method: req.method,
      redirect: "follow",
      headers: {
        Accept: "application/json"
      }
    };

    if (req.method === "POST") {
      fetchOptions.headers["Content-Type"] = "application/json";
      fetchOptions.body = await buildUpstreamBody(req);
    }

    const upstream = await fetch(targetUrl, fetchOptions);
    const text = await upstream.text();
    const status = statusFromBody(upstream.status, text);
    const contentType = upstream.headers.get("content-type") || "application/json; charset=utf-8";
    const action = targetUrl.searchParams.get("action");

    res.setHeader("Content-Type", contentType.includes("json") ? "application/json; charset=utf-8" : contentType);
    res.setHeader(
      "Cache-Control",
      req.method === "GET" && action === "getCatalog"
        ? "s-maxage=300, stale-while-revalidate=600"
        : "no-store"
    );

    return res.status(status).send(text);
  } catch (error) {
    return res.status(500).json({
      status: 500,
      error: error.message || "Apps Script proxy failed"
    });
  }
}
