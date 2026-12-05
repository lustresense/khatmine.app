import { describe, expect, test } from "bun:test";
import { PostgresSyncStore } from "../src/db/store.ts";

// Deterministic pool double; no socket, credentials, module mocks, or live DB.
class TransactionPool {
  events: string[] = [];
  accounts = new Map<string, any>();
  requests = new Map<string, any>();
  nextId = 0;
  locks = new Map<string, Promise<void>>();
  zeroUpdate = false;
  zeroInsert = false;
  failRequest = false;
  conflictSnapshot: any;
  failOperation?: string;
  failConnect = false;
  releaseErrors: (Error | undefined)[] = [];
  key(account: string, request: string) { return JSON.stringify([account, request]); }
  async query(sql: string, params: any[] = []) {
    this.events.push("pool:read");
    if (!sql.startsWith("SELECT version,") || sql.includes("FOR UPDATE")) {
      throw new Error("transaction escaped connection");
    }
    expect(sql).toContain("WHERE account_id = $1");
    const row = this.accounts.get(params[0]);
    return { rows: row ? [structuredClone(row)] : [], rowCount: row ? 1 : 0 };
  }
  async connect() {
    const id = ++this.nextId;
    this.events.push(`${id}:connect`);
    if (this.failConnect) throw new Error("connect failed");
    let active = false;
    let unlock: (() => void) | undefined;
    const accounts = new Map<string, any>();
    const requests = new Map<string, any>();
    const result = (rows: any[] = [], rowCount = rows.length) => ({ rows, rowCount });
    return {
      query: async (sql: string, p: any[] = []) => {
        const operation = sql.startsWith("BEGIN") ? "BEGIN"
          : sql.includes("pg_advisory_xact_lock") ? "LOCK"
          : sql.startsWith("SELECT result_snapshot") ? "REQUEST"
          : sql.startsWith("SELECT version") ? "CURRENT"
          : sql.startsWith("UPDATE users_progress") ? "UPDATE"
          : sql.startsWith("INSERT INTO users_progress") ? "INSERT"
          : sql.startsWith("INSERT INTO sync_requests") ? "SAVE_REQUEST" : sql;
        this.events.push(`${id}:${operation}`);
        if (operation === this.failOperation) throw new Error(`${operation} failed`);
        if (operation === "BEGIN") {
          expect(sql).toBe("BEGIN ISOLATION LEVEL READ COMMITTED");
          active = true;
          return result();
        }
        if (!active && operation !== "ROLLBACK") throw new Error("query outside transaction");
        if (operation === "LOCK") {
          expect(sql).toBe("SELECT pg_advisory_xact_lock(hashtext($1))");
          const previous = this.locks.get(p[0]) || Promise.resolve();
          const held = new Promise<void>(resolve => { unlock = resolve; });
          this.locks.set(p[0], previous.then(() => held));
          await previous;
          return result();
        }
        if (operation === "ROLLBACK" || operation === "COMMIT") {
          if (operation === "COMMIT") {
            for (const [k, v] of accounts) this.accounts.set(k, v);
            for (const [k, v] of requests) this.requests.set(k, v);
          }
          active = false;
          unlock?.();
          return result();
        }
        if (operation === "REQUEST") {
          expect(sql).toContain("WHERE account_id = $1 AND request_id = $2");
          const snapshot = this.requests.get(this.key(p[0], p[1]));
          return result(snapshot ? [{ result_snapshot: structuredClone(snapshot) }] : []);
        }
        if (operation === "CURRENT") {
          expect(sql).toContain("WHERE account_id = $1 FOR UPDATE");
          const row = this.accounts.get(p[0]);
          return result(row ? [structuredClone(row)] : []);
        }
        if (operation === "INSERT" || operation === "UPDATE") {
          if (operation === "UPDATE") {
            expect(sql).toContain("WHERE account_id = $1 AND version = $6");
            if (this.zeroUpdate || this.accounts.get(p[0])?.version !== p[5]) return result();
          } else if (this.accounts.has(p[0])) throw new Error("duplicate account");
          if (operation === "INSERT" && this.zeroInsert) return result();
          accounts.set(p[0], { version: p[1], profile_data: JSON.parse(p[2]), progress_data: JSON.parse(p[3]), updated_at: p[4] });
          return result([], 1);
        }
        if (operation === "SAVE_REQUEST") {
          if (this.failRequest) throw new Error("request write failed");
          if (this.conflictSnapshot) {
            this.requests.set(this.key(p[0], p[1]), this.conflictSnapshot);
            return result();
          }
          const key = this.key(p[0], p[1]);
          if (this.requests.has(key)) return result();
          requests.set(key, JSON.parse(p[2]));
          return result([], 1);
        }
        throw new Error(`unexpected SQL: ${sql}`);
      },
      release: (error?: Error) => {
        this.events.push(`${id}:release`);
        this.releaseErrors.push(error);
        if (error) { active = false; unlock?.(); }
        expect(active).toBe(false);
      },
    };
  }
}

// All storage operations use the injected fake pool; no module-global mocks.
function storeFor(pool: TransactionPool) {
  return new PostgresSyncStore(pool);
}

describe("PostgresSyncStore transaction contract (fake pool)", () => {
  test("commits account and request on one connection before release", async () => {
    const pool = new TransactionPool();
    const snapshot = await storeFor(pool).apply("account-a", "request-1", 0, { profileData: { name: "A" } });
    expect(snapshot.version).toBe(1);
    expect(pool.accounts.get("account-a").profile_data).toEqual({ name: "A" });
    expect(pool.requests.get(pool.key("account-a", "request-1"))).toEqual(snapshot);
    expect(pool.events).toEqual(["1:connect", "1:BEGIN", "1:LOCK", "1:REQUEST", "1:CURRENT", "1:INSERT", "1:SAVE_REQUEST", "1:COMMIT", "1:release"]);
  });
});

test("zero-row CAS rolls back without recording a phantom snapshot", async () => {
  const pool = new TransactionPool();
  const store = storeFor(pool);
  await store.apply("a", "seed", 0, { profileData: { name: "original" }, progressData: { page: 4 } });
  const before = structuredClone(pool.accounts.get("a"));
  pool.events = [];
  pool.zeroUpdate = true;
  await expect(store.apply("a", "loser", 1, { progressData: { page: 9 } })).rejects.toThrow("Sync version conflict");
  expect(pool.accounts.get("a")).toEqual(before);
  expect(pool.requests.has(pool.key("a", "loser"))).toBe(false);
  expect(pool.events).toEqual(["2:connect", "2:BEGIN", "2:LOCK", "2:REQUEST", "2:CURRENT", "2:UPDATE", "2:ROLLBACK", "2:release"]);
});

test("idempotency insert conflict never commits or returns the losing snapshot", async () => {
  const pool = new TransactionPool();
  const store = storeFor(pool);
  await store.apply("a", "seed", 0, { progressData: { page: 4 } });
  const before = structuredClone(pool.accounts.get("a"));
  const winner = { version: 1, progressData: { page: 4 }, updatedAt: before.updated_at };
  pool.conflictSnapshot = winner; // Simulates a writer outside this lock protocol.
  pool.events = [];
  await expect(store.apply("a", "duplicate", 1, { progressData: { page: 99 } })).rejects.toThrow("Sync request conflict");
  expect(pool.accounts.get("a")).toEqual(before);
  expect(pool.events.slice(-2)).toEqual(["2:ROLLBACK", "2:release"]);
  expect(await store.apply("a", "duplicate", 1, { progressData: { page: 99 } })).toEqual(winner);
});

test("zero-row first insert cannot create a phantom request", async () => {
  const pool = new TransactionPool();
  pool.zeroInsert = true;
  await expect(storeFor(pool).apply("a", "first", 0, {})).rejects.toThrow("Sync version conflict");
  expect(pool.accounts.size).toBe(0);
  expect(pool.requests.size).toBe(0);
  expect(pool.events.slice(-2)).toEqual(["1:ROLLBACK", "1:release"]);
});

for (const seeded of [false, true]) {
  test(`request write failure rolls back ${seeded ? "update" : "first insert"}`, async () => {
    const pool = new TransactionPool();
    const store = storeFor(pool);
    if (seeded) await store.apply("a", "seed", 0, { profileData: { name: "A" }, progressData: { page: 2 } });
    const before = structuredClone(pool.accounts);
    const history = structuredClone(pool.requests);
    pool.failRequest = true;
    await expect(store.apply("a", "fail", seeded ? 1 : 0, { progressData: { page: 88 } })).rejects.toThrow("request write failed");
    expect(pool.accounts).toEqual(before);
    expect(pool.requests).toEqual(history);
    expect(pool.events.slice(-2).map(x => x.split(":")[1])).toEqual(["ROLLBACK", "release"]);
  });

  test(`concurrent duplicate request commits once (seeded: ${seeded})`, async () => {
    const pool = new TransactionPool();
    const store = storeFor(pool);
    if (seeded) await store.apply("a", "seed", 0, { profileData: { name: "A" } });
    pool.events = [];
    const version = seeded ? 1 : 0;
    const results = await Promise.all([
      store.apply("a", "same", version, { progressData: { page: 3 } }),
      storeFor(pool).apply("a", "same", version, { progressData: { page: 999 } }),
    ]);
    expect(results[1]).toEqual(results[0]);
    expect(results[0].progressData).toEqual({ page: 3 });
    expect(pool.accounts.get("a").version).toBe(version + 1);
    expect(pool.events.filter(x => x.endsWith(":SAVE_REQUEST"))).toHaveLength(1);
    const first = seeded ? 2 : 1;
    expect(pool.events.indexOf(`${first + 1}:LOCK`)).toBeLessThan(pool.events.indexOf(`${first}:COMMIT`));
    expect(pool.events.indexOf(`${first + 1}:REQUEST`)).toBeGreaterThan(pool.events.indexOf(`${first}:COMMIT`));
    await store.apply("a", "later", version + 1, { progressData: { page: 6 } });
    expect(await store.apply("a", "same", version, { progressData: { page: 999 } })).toEqual(results[0]);
    expect((await store.read("a"))?.version).toBe(version + 2);
    expect((await store.read("a"))?.progressData).toEqual({ page: 6 });
  });
}

for (const seeded of [false, true]) {
  for (const profileFirst of [true, false]) {
    test(`concurrent CAS preserves both fields after retry (seeded: ${seeded}, profile first: ${profileFirst})`, async () => {
      const pool = new TransactionPool();
      const store = storeFor(pool);
      if (seeded) await store.apply("a", "seed", 0, {});
      pool.events = [];
      const version = seeded ? 1 : 0;
      const profile = { profileData: { name: "A", setting: "keep" } };
      const progress = { progressData: { page: 4, streak: 2 } };
      const first = profileFirst ? profile : progress;
      const second = profileFirst ? progress : profile;
      const results = await Promise.allSettled([
        store.apply("a", "first", version, first),
        storeFor(pool).apply("a", "second", version, second),
      ]);
      expect(results.map(x => x.status)).toEqual(["fulfilled", "rejected"]);
      if (results[1].status === "rejected") expect(results[1].reason.message).toBe("Sync version conflict");
      expect(pool.accounts.get("a").version).toBe(version + 1);
      expect(pool.requests.has(pool.key("a", "second"))).toBe(false);
      expect(pool.events.filter(x => x.endsWith(seeded ? ":UPDATE" : ":INSERT"))).toHaveLength(1);
      const id = seeded ? 2 : 1;
      expect(pool.events.indexOf(`${id + 1}:LOCK`)).toBeLessThan(pool.events.indexOf(`${id}:COMMIT`));
      expect(pool.events.indexOf(`${id + 1}:CURRENT`)).toBeGreaterThan(pool.events.indexOf(`${id}:COMMIT`));
      const merged = await store.apply("a", "second", version + 1, second);
      expect(merged.profileData).toEqual(profile.profileData);
      expect(merged.progressData).toEqual(progress.progressData);
      const patched = await store.apply("a", "patch", version + 2, { profileData: { name: "B" }, progressData: { page: 8 } });
      expect(patched.profileData).toEqual({ name: "B", setting: "keep" });
      expect(patched.progressData).toEqual({ page: 8, streak: 2 });
    });
  }
}

test("same request IDs and SQL-looking account IDs stay isolated", async () => {
  const pool = new TransactionPool();
  const store = storeFor(pool);
  const a = "a'; DROP TABLE users_progress; --";
  const [first, other] = await Promise.all([
    store.apply(a, "same", 0, { profileData: { name: "A" }, progressData: { page: 2 } }),
    store.apply("b", "same", 0, { profileData: { name: "B" }, progressData: { page: 9 } }),
  ]);
  expect(first.profileData).toEqual({ name: "A" });
  expect(other.profileData).toEqual({ name: "B" });
  expect(await store.apply("b", "same", 0, { progressData: { page: 2 } })).toEqual(other);
  expect((await store.read(a))?.progressData).toEqual({ page: 2 });
  expect((await store.read("b"))?.progressData).toEqual({ page: 9 });
  expect(await store.read("missing")).toBeUndefined();
  expect(pool.requests.size).toBe(2);
});

test("commit failure rolls back without reporting success", async () => {
  const pool = new TransactionPool();
  pool.failOperation = "COMMIT";
  await expect(storeFor(pool).apply("a", "r", 0, {})).rejects.toThrow("COMMIT failed");
  expect(pool.accounts.size).toBe(0);
  expect(pool.requests.size).toBe(0);
  expect(pool.events.slice(-3)).toEqual(["1:COMMIT", "1:ROLLBACK", "1:release"]);
});

test("rollback failure discards the client and preserves the original error", async () => {
  const pool = new TransactionPool();
  pool.failRequest = true;
  pool.failOperation = "ROLLBACK";
  await expect(storeFor(pool).apply("a", "r", 0, {})).rejects.toThrow("request write failed");
  expect(pool.releaseErrors[0]?.message).toBe("ROLLBACK failed");
  expect(pool.accounts.size).toBe(0);
  expect(pool.requests.size).toBe(0);
  expect(pool.events.slice(-2)).toEqual(["1:ROLLBACK", "1:release"]);
});

test("begin failure still releases its connection", async () => {
  const pool = new TransactionPool();
  pool.failOperation = "BEGIN";
  await expect(storeFor(pool).apply("a", "r", 0, {})).rejects.toThrow("BEGIN failed");
  expect(pool.events).toEqual(["1:connect", "1:BEGIN", "1:ROLLBACK", "1:release"]);
});

test("connect failure performs no queries; invalid IDs do not acquire a client", async () => {
  const pool = new TransactionPool();
  pool.failConnect = true;
  await expect(storeFor(pool).apply("a", "r", 0, {})).rejects.toThrow("connect failed");
  expect(pool.events).toEqual(["1:connect"]);
  pool.events = [];
  await expect(storeFor(pool).apply("", "r", 0, {})).rejects.toThrow("accountId and requestId are required");
  await expect(storeFor(pool).apply("a", "", 0, {})).rejects.toThrow("accountId and requestId are required");
  expect(pool.events).toEqual([]);
  await expect(storeFor(pool).read("")).rejects.toThrow("accountId is required");
});
