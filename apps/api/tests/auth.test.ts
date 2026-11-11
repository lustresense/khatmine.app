import { describe, expect, test } from "bun:test";
import { resolveConfig } from "../src/config/env.ts";
import { authenticate } from "../src/middleware/auth.ts";

import { resolveDbSsl } from "../src/db/pool.ts";

describe("production database TLS security", () => {
  test("enforces rejectUnauthorized: true by default in production", () => {
    const config = resolveConfig({ NODE_ENV: "production", DATABASE_URL: "postgres://fake" });
    expect(config.dbSslRejectUnauthorized).toBe(true);
    const ssl = resolveDbSsl(config);
    expect(ssl).toEqual({ rejectUnauthorized: true });
  });

  test("disables SSL in development mode", () => {
    const config = resolveConfig({ NODE_ENV: "development", DATABASE_URL: "postgres://fake" });
    expect(resolveDbSsl(config)).toBeUndefined();
  });

  test("attaches CA bundle when provided via PGSSLROOTCERT", () => {
    const config = resolveConfig({ NODE_ENV: "production", DATABASE_URL: "postgres://fake", PGSSLROOTCERT: "CERT_LINE1\nCERT_LINE2" });
    expect(config.dbSslCa).toBe(["CERT_LINE1", "CERT_LINE2"].join(String.fromCharCode(10)));
    expect(resolveDbSsl(config)).toEqual({ rejectUnauthorized: true, ca: ["CERT_LINE1", "CERT_LINE2"].join(String.fromCharCode(10)) });
  });
});

describe("authentication security", () => {
  test("rejects mock mode in production", () => {
    expect(() => resolveConfig({ NODE_ENV: "production", AUTH_MODE: "mock" })).toThrow("AUTH_MODE=mock is forbidden in production");
  });
  test("rejects fake tokens despite spoofed identity headers", async () => {
    const request = new Request("http://localhost/api/progress", { headers: { authorization: "Bearer forged-token", "x-user-uid": "victim", "x-user-email": "victim@example.com" } });
    await expect(authenticate(request, { env: resolveConfig({ NODE_ENV: "test", AUTH_MODE: "firebase", FIREBASE_PROJECT_ID: "project" }), fetcher: async () => new Response("{}", { status: 401 }) })).rejects.toThrow();
  });
  test("derives UID from verified token, ignores spoof headers", async () => {
    const payload = { aud: "project", iss: "https://securetoken.google.com/project", sub: "real-uid", email: "real@example.com", email_verified: true, exp: Math.floor(Date.now()/1000)+3600 };
    const user = await authenticate(new Request("http://localhost", { headers: { authorization: "Bearer valid", "x-user-uid": "spoof", "x-user-email": "spoof@example.com" } }), { env: resolveConfig({ NODE_ENV: "test", AUTH_MODE: "firebase", FIREBASE_PROJECT_ID: "project" }), fetcher: async () => Response.json(payload) });
    expect(user.uid).toBe("real-uid");
    expect(user.email).toBe("real@example.com");
  });
});
