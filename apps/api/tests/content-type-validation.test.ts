import { describe, expect, test } from "bun:test";
import type { VerifiedUser } from "../src/middleware/auth.ts";
import { MemorySyncStore } from "../src/routes/sync.ts";
import { handleProgressPost, handleSyncPost } from "../src/handlers/progress.ts";

function makeReq(path: string, init: RequestInit = {}): Request {
  return new Request("http://localhost" + path, init);
}

function mockAuth(user: VerifiedUser | Error) {
  return async () => { if (user instanceof Error) throw user; return user; };
}

function mockStore() {
  return new MemorySyncStore();
}

const validUser: VerifiedUser = { uid: "user-1", email: "a@b.com", name: "", picture: "" };

describe("Content-Type validation (exact media type before semicolon)", () => {
  test("application/jsonevil -> 415 (not accepted by exact media type)", async () => {
    const req = makeReq("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/jsonevil" },
      body: JSON.stringify({ progressData: { page: 1 } })
    });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(415);
  });

  test("application/json; charset=utf-8 -> 200 (valid with charset)", async () => {
    const req = makeReq("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ progressData: { page: 1 }, requestId: "req-1" })
    });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(200);
  });

  test("application/json;charset=utf-8 -> 200 (valid no space)", async () => {
    const req = makeReq("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json;charset=utf-8" },
      body: JSON.stringify({ progressData: { page: 1 }, requestId: "req-2" })
    });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(200);
  });

  test("APPLICATION/JSON -> 200 (case-insensitive)", async () => {
    const req = makeReq("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "APPLICATION/JSON" },
      body: JSON.stringify({ progressData: { page: 1 }, requestId: "req-3" })
    });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(200);
  });

  test("application/vnd.api+json -> 415 (different media type)", async () => {
    const req = makeReq("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/vnd.api+json" },
      body: JSON.stringify({ progressData: { page: 1 } })
    });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(415);
  });
});

describe("Content-Type validation - additional edge cases", () => {
  test("application/json; charset=UTF-8 -> 200 (uppercase charset)", async () => {
    const req = makeReq("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify({ progressData: { page: 1 }, requestId: "req-4" })
    });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(200);
  });

  test("text/json -> 415 (not application/json)", async () => {
    const req = makeReq("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "text/json" },
      body: JSON.stringify({ progressData: { page: 1 } })
    });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(415);
  });

  test("application/x.json -> 415 (not exact match)", async () => {
    const req = makeReq("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/x.json" },
      body: JSON.stringify({ progressData: { page: 1 } })
    });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(415);
  });
});

describe("Payload size limit and streaming", () => {
  const MAX_BODY = 65536;

  test("stream size >65536 no Content-Length -> 413", async () => {
    const oversizedBody = "x".repeat(MAX_BODY + 1);
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(oversizedBody));
        controller.close();
      }
    });
    const req = makeReq("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: stream,
      duplex: "half"
    });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(413);
  });

  test("stream size >65536 with Content-Length -> 413 (early reject)", async () => {
    const oversizedBody = "x".repeat(MAX_BODY + 1);
    const req = makeReq("/api/progress", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Content-Length": String(MAX_BODY + 1)
      },
      body: JSON.stringify({ progressData: { page: 1 }, requestId: "req-5" })
    });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(413);
  });

  test("stream exactly 65536 bytes -> 200 (boundary)", async () => {
    const baseBody = { progressData: { page: 1, data: "x".repeat(MAX_BODY - 100) }, requestId: "req-6" };
    const bodyStr = JSON.stringify(baseBody);
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(bodyStr));
        controller.close();
      }
    });
    const req = makeReq("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: stream,
      duplex: "half"
    });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(200);
  });

  test("synthetic streaming chunked -> reader.cancel() on overflow", async () => {
    let cancelled = false;
    const stream = new ReadableStream({
      start(controller) {
        // Send chunks that exceed MAX_BODY
        const chunk = new TextEncoder().encode("x".repeat(10000));
        for (let i = 0; i < 10; i++) {
          controller.enqueue(chunk);
        }
        controller.close();
      },
      cancel() {
        cancelled = true;
      }
    });
    const req = makeReq("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: stream,
      duplex: "half"
    });
    const res = await handleProgressPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(413);
    expect(cancelled).toBe(true);
  });
});

describe("handleSyncPost Content-Type validation", () => {
  test("application/jsonevil -> 415", async () => {
    const req = makeReq("/api/sync", {
      method: "POST",
      headers: { "Content-Type": "application/jsonevil" },
      body: JSON.stringify({ accountId: "user-1", requestId: "req-1", expectedVersion: 0 })
    });
    const res = await handleSyncPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(415);
  });

  test("application/json; charset=UTF-8 -> 200", async () => {
    const req = makeReq("/api/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify({ accountId: "user-1", requestId: "req-2", expectedVersion: 0, progressData: { page: 1 } })
    });
    const res = await handleSyncPost(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(200);
  });
});
