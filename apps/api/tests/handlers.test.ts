import { describe, expect, test, beforeEach, afterEach } from "bun:test";
import type { VerifiedUser } from "../src/middleware/auth.ts";
import { MemorySyncStore } from "../src/routes/sync.ts";
import { handleProgressGet, handleProgressPost, handleSyncPost } from "../src/handlers/progress.ts";

function makeReq(path: string, init: RequestInit = {}): Request {
  return new Request(`http://localhost${path}`, init);
}

function mockAuth(user: VerifiedUser | Error) {
  return async () => { if (user instanceof Error) throw user; return user; };
}

interface StoreOpts { read?: any; readError?: Error; apply?: any; applyError?: Error }
function mockStore(opts: StoreOpts = {}) {
  const store = new MemorySyncStore();
  store.read = async () => { if (opts.readError) throw opts.readError; return opts.read; };
  store.apply = async (accountId: string, requestId: string, expectedVersion: number, data: any) => {
    if (opts.applyError) throw opts.applyError;
    if (opts.apply !== undefined) return opts.apply;
    return MemorySyncStore.prototype.apply.call(store, accountId, requestId, expectedVersion, data);
  };
  return store;
}

const validUser: VerifiedUser = { uid: "user-1", email: "a@b.com", name: "", picture: "" };

describe("progress GET handler", () => {
  test("auth error -> 401", async () => {
    const res = await handleProgressGet(makeReq("/api/progress"), mockAuth(new Error("Invalid token")), { store: mockStore({ read: { version: 0, profileData: {}, progressData: {}, updatedAt: "2024-01-01" } }) });
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe("Unauthorized");
  });

  test("store read failure -> 503 (generic, not 401)", async () => {
    const res = await handleProgressGet(makeReq("/api/progress"), mockAuth(validUser), { store: mockStore({ readError: new Error("DB down") }) });
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe("Service unavailable");
  });

  test("success returns progress", async () => {
    const res = await handleProgressGet(makeReq("/api/progress"), mockAuth(validUser), { store: mockStore({ read: { version: 1, progressData: { page: 5 }, updatedAt: "2024-01-01" } }) });
    expect(res.status).toBe(200);
    expect((await res.json()).data.progress.page).toBe(5);
  });

  test("not found returns 404", async () => {
    const res = await handleProgressGet(makeReq("/api/progress"), mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(404);
  });
});

describe("progress POST/PUT handler (auth BEFORE body)", () => {
  test("auth error -> 401 without reading body", async () => {
    const req = makeReq("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ progressData: { page: 1 } }) });
    const res = await handleProgressPost(req, mockAuth(new Error("Invalid token")), { store: mockStore() });
    expect(res.status).toBe(401);
  });

  test("missing Content-Type -> 415", async () => {
    const req = makeReq("/api/progress", { method: "POST", headers: { "Content-Type": "text/plain" }, body: "{}" });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(415);
  });

  test("non-JSON Content-Type -> 415", async () => {
    const req = makeReq("/api/progress", { method: "POST", headers: { "Content-Type": "application/xml" }, body: "<x/>" });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(415);
  });

  test("body > 65536 bytes -> 413", async () => {
    const req = makeReq("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: "x".repeat(65537) });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(413);
  });

  test("invalid JSON -> 400", async () => {
    const req = makeReq("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: "not json" });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("non-object body -> 400", async () => {
    const req = makeReq("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: "[]" });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("array progressData -> 400", async () => {
    const req = makeReq("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ progressData: [] }) });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("array profileData -> 400", async () => {
    const req = makeReq("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profileData: [] }) });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("success updates progress", async () => {
    const req = makeReq("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ progressData: { page: 7 }, requestId: "req-1" }) });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(200);
    expect((await res.json()).data.page).toBe(7);
  });
});

describe("sync POST handler", () => {
  test("auth error -> 401 before body", async () => {
    const req = makeReq("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: "x", requestId: "r", expectedVersion: 0, profileData: { displayName: "Test" } }) });
    const res = await handleSyncPost(req, mockAuth(new Error("Invalid token")), { store: mockStore() });
    expect(res.status).toBe(401);
  });

  test("missing Content-Type -> 415", async () => {
    const req = makeReq("/api/sync", { method: "POST", headers: { "Content-Type": "text/plain" }, body: "{}" });
    const res = await handleSyncPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(415);
  });

  test("body > 65536 -> 413", async () => {
    const req = makeReq("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: "x".repeat(65537) });
    const res = await handleSyncPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(413);
  });

  test("accountId mismatch UID -> 400", async () => {
    const req = makeReq("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: "other", requestId: "r", expectedVersion: 0, profileData: { displayName: "Test" } }) });
    const res = await handleSyncPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("expectedVersion negative -> 400", async () => {
    const req = makeReq("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: "user-1", requestId: "r", expectedVersion: -1, profileData: { displayName: "Test" } }) });
    const res = await handleSyncPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("expectedVersion non-integer -> 400", async () => {
    const req = makeReq("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: "user-1", requestId: "r", expectedVersion: 1.5, profileData: { displayName: "Test" } }) });
    const res = await handleSyncPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("requestId too long -> 400", async () => {
    const req = makeReq("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: "user-1", requestId: "x".repeat(129), expectedVersion: 0, profileData: { displayName: "Test" } }) });
    const res = await handleSyncPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("version conflict -> 409", async () => {
    const req = makeReq("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: "user-1", requestId: "r", expectedVersion: 0, profileData: { displayName: "Test" } }) });
    const res = await handleSyncPost(req, mockAuth(validUser), { store: mockStore({ read: { version: 5, profileData: {}, progressData: {}, updatedAt: "2024-01-01" }, applyError: new Error("Sync version conflict") }) });
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe("Version conflict");
  });

  test("store failure non-conflict -> 503 (generic, never e.message)", async () => {
    const req = makeReq("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: "user-1", requestId: "r", expectedVersion: 0, profileData: { displayName: "Test" } }) });
    const res = await handleSyncPost(req, mockAuth(validUser), { store: mockStore({ read: { version: 0, profileData: {}, progressData: {}, updatedAt: "2024-01-01" }, applyError: new Error("DB connection lost") }) });
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe("Service unavailable");
  });

  test("success returns snapshot", async () => {
    const req = makeReq("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: "user-1", requestId: "r", expectedVersion: 0, profileData: { name: "Test" } }) });
    const res = await handleSyncPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(200);
    expect((await res.json()).data.version).toBe(1);
  });
});

