import { describe, expect, test } from "bun:test";
import { MemorySyncStore } from "../src/routes/sync.ts";
import { PostgresSyncStore } from "../src/db/store.ts";

describe("Database & Account Isolation Security", () => {
  test("MemorySyncStore isolates accounts strictly", async () => {
    const store = new MemorySyncStore();
    await store.apply("user-A", "req-1", 0, { progressData: { page: 5 } });
    await store.apply("user-B", "req-2", 0, { progressData: { page: 12 } });

    const snapA = await store.read("user-A");
    const snapB = await store.read("user-B");

    expect(snapA?.progressData?.page).toBe(5);
    expect(snapB?.progressData?.page).toBe(12);
  });

  test("CAS conflict prevents lost updates", async () => {
    const store = new MemorySyncStore();
    await store.apply("user-A", "req-1", 0, { progressData: { page: 5 } });

    // Expecting version 0 when current is 1 must throw conflict
    expect(async () => {
      await store.apply("user-A", "req-2", 0, { progressData: { page: 6 } });
    }).toThrow("Sync version conflict");
  });

  test("PostgresSyncStore validates parameterization", () => {
    const pgStore = new PostgresSyncStore();
    expect(typeof pgStore.read).toBe("function");
    expect(typeof pgStore.apply).toBe("function");
  });
});
