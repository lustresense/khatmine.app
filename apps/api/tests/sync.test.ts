import { describe, expect, test } from "bun:test";
import { SyncStore } from "../src/routes/sync.ts";

describe("account sync", () => {
  test("is idempotent for repeated request IDs", async () => {
    const store = new SyncStore();
    const first = await store.apply("account-a", "req-1", 0, { progressData: { currentPage: 12 } });
    const replay = await store.apply("account-a", "req-1", 0, { progressData: { currentPage: 12 } });
    expect(first.version).toBe(1);
    expect(replay).toEqual(first);
    expect(store.read("account-a")?.progressData?.currentPage).toBe(12);
  });
  test("enforces compare-and-swap version per account", async () => {
    const store = new SyncStore();
    await store.apply("account-a", "req-1", 0, { profileData: { displayName: "A" } });
    await expect(store.apply("account-a", "req-2", 0, { profileData: { displayName: "B" } })).rejects.toThrow("Sync version conflict");
    const other = await store.apply("account-b", "req-3", 0, { progressData: { currentPage: 4 } });
    expect(other.version).toBe(1);
  });
});
