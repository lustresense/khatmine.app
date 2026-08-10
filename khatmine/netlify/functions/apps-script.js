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

function buildTargetUrl(event) {
  const target = getAppsScriptUrl();
  const params = event.queryStringParameters || {};

  Object.entries(params).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => target.searchParams.append(key, item));
    } else if (value !== undefined && value !== null) {
      target.searchParams.append(key, value);
    }
  });

  return target;
}

function signUid(uid) {
  const secret = process.env.SECRET_KEY || process.env.VITE_SECRET_KEY;
  if (!secret || !uid) return "";
  return createHmac("sha256", secret).update(uid).digest("hex").slice(0, 32);
}

function buildUpstreamBody(event) {
  const rawBody = event.isBase64Encoded
    ? Buffer.from(event.body || "", "base64").toString("utf8")
    : event.body || "";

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

export async function handler(event) {
  const method = event.httpMethod || "GET";
  const headers = {
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin"
  };

  if (!ALLOWED_METHODS.has(method)) {
    return {
      statusCode: 405,
      headers: { ...headers, Allow: "GET, POST, OPTIONS", "Content-Type": "application/json" },
      body: JSON.stringify({ status: 405, error: "Method not allowed" })
    };
  }

  if (method === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  try {
    const targetUrl = buildTargetUrl(event);
    const fetchOptions = {
      method,
      redirect: "follow",
      headers: {
        Accept: "application/json"
      }
    };

    if (method === "POST") {
      fetchOptions.headers["Content-Type"] = "application/json";
      fetchOptions.body = buildUpstreamBody(event);
    }

    const upstream = await fetch(targetUrl, fetchOptions);
    const text = await upstream.text();
    const statusCode = statusFromBody(upstream.status, text);
    const contentType = upstream.headers.get("content-type") || "application/json; charset=utf-8";
    const action = targetUrl.searchParams.get("action");

    return {
      statusCode,
      headers: {
        ...headers,
        "Content-Type": contentType.includes("json") ? "application/json; charset=utf-8" : contentType,
        "Cache-Control":
          method === "GET" && action === "getCatalog"
            ? "public, max-age=0, s-maxage=300, stale-while-revalidate=600"
            : "no-store"
      },
      body: text
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        status: 500,
        error: error.message || "Apps Script proxy failed"
      })
    };
  }
}
