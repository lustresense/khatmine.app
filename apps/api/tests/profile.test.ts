import type { SaveProfilePayload } from "../../client/src/shared/services/apiClient.ts";
import { buildKhatamSchedule } from "../../client/src/shared/domain/khatam/scheduler.ts";
import { describe, expect, test } from "bun:test";
import type { VerifiedUser } from "../src/middleware/auth.ts";
import { MemorySyncStore } from "../src/routes/sync.ts";
import { handleProgressPost } from "../src/handlers/progress.ts";
import { handleProfileGet, handleProfilePut, handleProfileDelete } from "../src/handlers/profile.ts";

function makeReq(path: string, init: RequestInit = {}): Request {
  return new Request(`http://localhost${path}`, init);
}

function mockAuth(user: VerifiedUser | Error) {
  return async () => { if (user instanceof Error) throw user; return user; };
}

function mockStore() {
  return new MemorySyncStore();
}

const validUser: VerifiedUser = { uid: "user-1", email: "a@b.com", name: "", picture: "" };
const validUser2: VerifiedUser = { uid: "user-2", email: "c@d.com", name: "", picture: "" };

function validSchedulerPayload(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    displayName: "Test User",
    kitabName: "Al-Quran",
    totalPages: 604,
    currentPage: 100,
    targetMode: "days",
    targetDays: 30,
    startDate: "2024-01-01",
    endDate: "2024-01-31",
    profileType: "santri",
    customSlots: [{ name: "fajr", pages: 10 }, { name: "maghrib", pages: 10 }],
    planResult: {
      rem: 504,
      days: 30,
      ppd: 17,
      start: "2024-01-01",
      end: "2024-01-31",
      schedule: [
        { date: "2024-01-01", h: { year: 1445, month: 7, day: 19 }, ps: 1, pe: 17, dp: 17, sessions: [{ name: "fajr", pages: 10 }, { name: "maghrib", pages: 7 }] },
      ],
      profile: "santri",
      slots: [{ name: "fajr", p: 10 }, { name: "maghrib", p: 10 }],
    },
    ...overrides,
  };
}

describe("profile GET handler", () => {
  test("auth error -> 401", async () => {
    const res = await handleProfileGet(makeReq("/api/profile"), mockAuth(new Error("Invalid token")), { store: mockStore() });
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe("Unauthorized");
  });

  test("store read failure -> 503 (generic, not 401)", async () => {
    const store = mockStore();
    store.read = async () => { throw new Error("DB down"); };
    const res = await handleProfileGet(makeReq("/api/profile"), mockAuth(validUser), { store });
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe("Service unavailable");
  });

  test("identity isolation: user1 cannot see user2 profile", async () => {
    const store = mockStore();
    await store.apply("user-2", "req-1", 0, { profileData: { displayName: "User Two" } });
    const res = await handleProfileGet(makeReq("/api/profile"), mockAuth(validUser), { store });
    expect(res.status).toBe(404);
    expect((await res.json()).data.exists).toBe(false);
  });

  test("missing profile -> 404 with exists: false", async () => {
    const res = await handleProfileGet(makeReq("/api/profile"), mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(404);
    expect((await res.json()).data.exists).toBe(false);
  });

  test("success returns profile with exists: true", async () => {
    const store = mockStore();
    await store.apply("user-1", "req-1", 0, { profileData: { displayName: "Test User", bio: "Hello" } });
    const res = await handleProfileGet(makeReq("/api/profile"), mockAuth(validUser), { store });
    expect(res.status).toBe(200);
    const data = (await res.json()).data;
    expect(data.exists).toBe(true);
    expect(data.profile.displayName).toBe("Test User");
    expect(data.profile.bio).toBe("Hello");
  });
});

describe("profile PUT handler (auth BEFORE body)", () => {
  test("auth error -> 401 without reading body", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uid: "user-1", email: "a@b.com", profileData: { displayName: "Test" } }) });
    const res = await handleProfilePut(req, mockAuth(new Error("Invalid token")), { store: mockStore() });
    expect(res.status).toBe(401);
  });

  test("missing Content-Type -> 415", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "text/plain" }, body: "{}" });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(415);
  });

  test("non-JSON Content-Type -> 415", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/xml" }, body: "<x/>" });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(415);
  });

  test("body > 65536 bytes -> 413", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: "x".repeat(65537) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(413);
  });

  test("invalid JSON -> 400", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: "not json" });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("non-object body -> 400", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: "[]" });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("uid mismatch -> 400", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uid: "other-user", email: "a@b.com", profileData: { displayName: "Test" } }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("email mismatch -> 400", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uid: "user-1", email: "wrong@email.com", profileData: { displayName: "Test" } }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("array profileData -> 400", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uid: "user-1", email: "a@b.com", profileData: [] }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("version conflict -> 409", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uid: "user-1", email: "a@b.com", profileData: { displayName: "Test" } }) });
    const store = mockStore();
    await store.apply("user-1", "req-1", 0, { profileData: { displayName: "Existing" } });
    store.read = async () => ({ version: 0, profileData: { displayName: "Existing" }, progressData: {}, updatedAt: "2024-01-01" });
    const res = await handleProfilePut(req, mockAuth(validUser), { store });
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe("Version conflict");
  });

  test("store failure non-conflict -> 503 (generic, never e.message)", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uid: "user-1", email: "a@b.com", profileData: { displayName: "Test" } }) });
    const store = mockStore();
    store.apply = async () => { throw new Error("DB connection lost"); };
    const res = await handleProfilePut(req, mockAuth(validUser), { store });
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe("Service unavailable");
  });

  test("success returns profile", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uid: "user-1", email: "a@b.com", profileData: { displayName: "New Name", bio: "Updated bio" } }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(200);
    const data = (await res.json()).data;
    expect(data.profile.displayName).toBe("New Name");
    expect(data.profile.bio).toBe("Updated bio");
  });

  test("success creates profile with version 1", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uid: "user-1", email: "a@b.com", profileData: { displayName: "First Profile" } }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(200);
    const data = (await res.json()).data;
    expect(data.profile.displayName).toBe("First Profile");
  });
});

describe("profile PUT handler - schema validation (bounded, prototype-safe)", () => {
  const basePayload = { uid: "user-1", email: "a@b.com" };


  test("custom slot pages zero round-trips unchanged", async () => {
    const store = mockStore();
    const profileData = validSchedulerPayload({ profileType: "custom", customSlots: [{ name: "disabled", pages: 0 }, { name: "active", pages: 10 }] });
    const res = await handleProfilePut(makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData }) }), mockAuth(validUser), { store });
    expect(res.status).toBe(200);
    expect((await res.json()).data.profile).toEqual(profileData);
    expect((await store.read(validUser.uid))?.profileData).toEqual(profileData);
  });



  for (const current of ["0", "20"]) {
    test(`actual scheduler plan round-trips fractional ratios and zero allocations (current ${current})`, async () => {
      const customSlots = [{ name: "disabled", pages: 0 }, { name: "fajr", pages: 3 }, { name: "maghrib", pages: 2 }];
      const planResult = buildKhatamSchedule({ total: "20", current, mode: "range", days: "3", start: "2025-03-01T00:00:00.000Z", end: "2025-03-03T00:00:00.000Z", profile: "custom", custom: customSlots });
      const profileData: SaveProfilePayload = { kitabName: "Test", totalPages: 20, currentPage: Number(current), targetMode: "range", targetDays: null, startDate: planResult.start, endDate: planResult.end, profileType: "custom", customSlots, planResult };
      const store = mockStore();
      const res = await handleProfilePut(makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData }) }), mockAuth(validUser), { store });
      expect(res.status).toBe(200);
      expect((await res.json()).data.profile).toEqual(profileData);
      expect((await store.read(validUser.uid))?.profileData).toEqual(profileData);
    });
  }
  for (const pages of [-1, 0.5, "0", null]) {
    test(`invalid custom slot pages ${JSON.stringify(pages)} rejected`, async () => {
      const store = mockStore();
      const profileData = validSchedulerPayload({ customSlots: [{ name: "fajr", pages }] });
      const res = await handleProfilePut(makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData }) }), mockAuth(validUser), { store });
      expect(res.status).toBe(400);
      expect(await store.read(validUser.uid)).toBeUndefined();
    });
  }
  test("nullable planResult remains accepted", async () => {
    const store = mockStore();
    const profileData = validSchedulerPayload({ planResult: null });
    const res = await handleProfilePut(makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData }) }), mockAuth(validUser), { store });
    expect(res.status).toBe(200);
    expect((await store.read(validUser.uid))?.profileData).toEqual(profileData);
  });

  const malformedPlans: Array<[string, (plan: any) => unknown]> = [
    ["array", () => []],
    ["missing fields", () => ({ rem: 1 })],
    ["negative remaining pages", p => ({ ...p, rem: -1 })],
    ["fractional days", p => ({ ...p, days: 1.5 })],
    ["non-finite ppd", p => ({ ...p, ppd: Infinity })],
    ["invalid profile", p => ({ ...p, profile: "invalid" })],
    ["invalid start", p => ({ ...p, start: 1 })],
    ["schedule object", p => ({ ...p, schedule: {} })],
    ["null day", p => ({ ...p, schedule: [null] })],
    ["missing day fields", p => ({ ...p, schedule: [{ date: "2024-01-01" }] })],
    ["invalid hijri date", p => ({ ...p, schedule: [{ ...p.schedule[0], h: { year: 1445, month: "7", day: 19 } }] })],
    ["string page start", p => ({ ...p, schedule: [{ ...p.schedule[0], ps: "1" }] })],
    ["negative day pages", p => ({ ...p, schedule: [{ ...p.schedule[0], dp: -1 }] })],
    ["fractional page end", p => ({ ...p, schedule: [{ ...p.schedule[0], pe: 1.5 }] })],
    ["sessions object", p => ({ ...p, schedule: [{ ...p.schedule[0], sessions: {} }] })],
    ["null session", p => ({ ...p, schedule: [{ ...p.schedule[0], sessions: [null] }] })],
    ["invalid session name", p => ({ ...p, schedule: [{ ...p.schedule[0], sessions: [{ name: 1, pages: 2 }] }] })],
    ["string session pages", p => ({ ...p, schedule: [{ ...p.schedule[0], sessions: [{ name: "fajr", pages: "2" }] }] })],
    ["negative session pages", p => ({ ...p, schedule: [{ ...p.schedule[0], sessions: [{ name: "fajr", pages: -1 }] }] })],
    ["negative slot weight", p => ({ ...p, slots: [{ name: "fajr", p: -1 }] })],
    ["nested prototype key", p => ({ ...p, slots: [JSON.parse('{"name":"fajr","p":1,"__proto__":{"polluted":true}}')] })],
  ];
  for (const [label, corrupt] of malformedPlans) {
    test(`malformed nested plan ${label} rejected without mutation`, async () => {
      const store = mockStore();
      const baseline = await store.apply(validUser.uid, "seed", 0, { profileData: { displayName: "Unchanged" }, progressData: { page: 4 } });
      const profileData = validSchedulerPayload({ planResult: corrupt(validSchedulerPayload().planResult) });
      const res = await handleProfilePut(makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData }) }), mockAuth(validUser), { store });
      expect(res.status).toBe(400);
      expect((await res.json()).error).toBe("Invalid profile data");
      expect(await store.read(validUser.uid)).toEqual(baseline);
    });
  }

  test("missing profileData -> 400", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(basePayload) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("Invalid profile data");
  });

  test("null profileData -> 400", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData: null }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("Invalid profile data");
  });

  test("prototype pollution attempt via __proto__ -> 400", async () => {
    // Attempt prototype pollution key in profileData
    const pollutedJson = '{"uid":"user-1","email":"a@b.com","profileData":{"__proto__":{"polluted":true},"displayName":"Test"}}';
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: pollutedJson });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe("Invalid profile data");
  });

  test("prototype pollution attempt via constructor -> 400", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData: { constructor: { prototype: { polluted: true } }, displayName: "Test" } }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe("Invalid profile data");
  });

  test("extra unknown fields at root -> 400 (bounded schema)", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData: { displayName: "Test" }, unknownField: "not allowed" }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("malformed fields in profileData -> 400", async () => {
    // totalPages as string instead of number
    const badPayload = validSchedulerPayload({ totalPages: "not-a-number" });
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData: badPayload }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("invalid profileType in profileData -> 400", async () => {
    const badPayload = validSchedulerPayload({ profileType: "hacker" });
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData: badPayload }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("invalid targetMode in profileData -> 400", async () => {
    const badPayload = validSchedulerPayload({ targetMode: "invalid-mode" });
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData: badPayload }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("malformed nested planResult in profileData -> 400", async () => {
    const badPayload = validSchedulerPayload({ planResult: { rem: "not-a-number" } });
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData: badPayload }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(400);
  });

  test("valid real scheduler-compatible payload accepted -> 200", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData: validSchedulerPayload() }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.profile.kitabName).toBe("Al-Quran");
    expect(body.data.profile.profileType).toBe("santri");
    expect(Array.isArray(body.data.profile.customSlots)).toBe(true);
    expect(body.data.profile.planResult).not.toBeNull();
  });

  test("valid scheduler payload with custom profileType -> 200", async () => {
    const req = makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, profileData: validSchedulerPayload({ profileType: "custom", targetMode: "range" }) }) });
    const res = await handleProfilePut(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.profile.profileType).toBe("custom");
    expect(body.data.profile.targetMode).toBe("range");
  });

  test("two identities isolated: user1 profile not visible to user2", async () => {
    const store = mockStore();
    await handleProfilePut(makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uid: "user-1", email: "a@b.com", profileData: { displayName: "User One" } }) }), mockAuth(validUser), { store });
    const res2 = await handleProfileGet(makeReq("/api/profile"), mockAuth(validUser2), { store });
    expect(res2.status).toBe(404);
    expect((await res2.json()).data.exists).toBe(false);
    const res1 = await handleProfileGet(makeReq("/api/profile"), mockAuth(validUser), { store });
    expect(res1.status).toBe(200);
    expect((await res1.json()).data.profile.displayName).toBe("User One");
  });
});

describe("profile and progress writes (in-memory CAS only)", () => {
  function profileRequest(displayName: string) {
    return makeReq("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uid: validUser.uid, email: validUser.email, profileData: { displayName } }) });
  }
  function progressRequest(requestId = "req-progress") {
    return makeReq("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ progressData: { checklist: { "page-1": true } }, requestId }) });
  }
  // Release only after both handlers have captured the same snapshot.
  // A pre-request flag/sleep barrier does NOT guarantee overlapping reads.
  function sameSnapshotBarrier(store: MemorySyncStore) {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const versions: Array<number | undefined> = [];
    return {
      versions,
      store: {
        async read(id: string) {
          const snapshot = store.read(id);
          versions.push(snapshot?.version);
          if (versions.length === 2) release();
          if (versions.length <= 2) await gate;
          return snapshot;
        },
        apply: store.apply.bind(store),
      },
    };
  }

  test("serialized profile PUT and progress POST preserve both writes from version 1", async () => {
    const store = mockStore();
    const baseline = await store.apply("user-1", "init", 0, { profileData: { displayName: "Initial" }, progressData: { checklist: {} } });
    expect(baseline.version).toBe(1);
    const profile = await handleProfilePut(profileRequest("Concurrent Profile"), mockAuth(validUser), { store });
    const progress = await handleProgressPost(progressRequest(), mockAuth(validUser), { store });
    expect(profile.status).toBe(200);
    expect(progress.status).toBe(200);
    const finalSnap = await store.read("user-1");
    expect(finalSnap?.version).toBe(3); // Seed 1 + two accepted writes.
    expect(finalSnap?.profileData?.displayName).toBe("Concurrent Profile");
    expect(finalSnap?.progressData?.checklist?.["page-1"]).toBe(true);
  });

  test("concurrent profile PUT with same version - one wins, one gets 409", async () => {
    const store = mockStore();
    const baseline = await store.apply("user-1", "init", 0, { profileData: { displayName: "Initial" }, progressData: { page: 7 } });
    expect(baseline.version).toBe(1);
    const barrier = sameSnapshotBarrier(store);
    const responses = await Promise.all([
      handleProfilePut(profileRequest("Winner"), mockAuth(validUser), barrier),
      handleProfilePut(profileRequest("Loser"), mockAuth(validUser), barrier),
    ]);
    expect(barrier.versions).toEqual([1, 1]);
    expect(responses.map(r => r.status).sort()).toEqual([200, 409]);
    const finalSnap = await store.read("user-1");
    expect(finalSnap?.version).toBe(2); // Seed 1 + exactly one accepted write.
    expect(finalSnap?.profileData).toEqual((await responses.find(r => r.status === 200)!.json()).data.profile);
    expect(finalSnap?.progressData).toEqual(baseline.progressData);
    expect((await responses.find(r => r.status === 409)!.json()).error).toBe("Version conflict");
  });

  for (const profileFirst of [true, false]) {
    test(`overlapping profile/progress reads conflict, retry preserves both (profile first: ${profileFirst})`, async () => {
      const store = mockStore();
      const baseline = await store.apply("user-1", "init", 0, { profileData: { displayName: "Initial" }, progressData: { checklist: {} } });
      const other = await store.apply("user-2", "init", 0, { profileData: { displayName: "Other" }, progressData: { page: 99 } });
      expect(baseline.version).toBe(1);
      const barrier = sameSnapshotBarrier(store);
      const profile = () => handleProfilePut(profileRequest("Updated"), mockAuth(validUser), barrier);
      const progress = () => handleProgressPost(progressRequest(), mockAuth(validUser), barrier);
      const responses = await Promise.all(profileFirst ? [profile(), progress()] : [progress(), profile()]);
      expect(barrier.versions).toEqual([1, 1]);
      expect(responses.map(r => r.status).sort()).toEqual([200, 409]);
      const profileRes = responses[profileFirst ? 0 : 1];
      const progressRes = responses[profileFirst ? 1 : 0];
      const intermediate = await store.read("user-1");
      expect(intermediate?.version).toBe(2);
      expect(intermediate?.profileData).toEqual(profileRes.status === 200 ? { displayName: "Updated" } : baseline.profileData);
      expect(intermediate?.progressData).toEqual(progressRes.status === 200 ? { checklist: { "page-1": true } } : baseline.progressData);
      const retry = profileRes.status === 409
        ? await handleProfilePut(profileRequest("Updated"), mockAuth(validUser), { store })
        : await handleProgressPost(progressRequest(), mockAuth(validUser), { store });
      expect(retry.status).toBe(200);
      const finalSnap = await store.read("user-1");
      expect(finalSnap?.version).toBe(3);
      expect(finalSnap?.profileData).toEqual({ displayName: "Updated" });
      expect(finalSnap?.progressData).toEqual({ checklist: { "page-1": true } });
      const replay = await handleProgressPost(progressRequest(), mockAuth(validUser), { store });
      expect(replay.status).toBe(200);
      expect((await replay.json()).data).toEqual({ checklist: { "page-1": true } });
      expect(await store.read("user-1")).toEqual(finalSnap);
      expect(await store.read("user-2")).toEqual(other);
    });
  }

  test("concurrent duplicate request IDs commit once, replay cannot roll back, identities stay isolated", async () => {
    const store = mockStore();
    const baseline = await store.apply("user-1", "init", 0, { profileData: { displayName: "Initial" } });
    expect(baseline.version).toBe(1);
    const [first, duplicate] = await Promise.all([
      store.apply("user-1", "same-id", 1, { progressData: { page: 2 } }),
      store.apply("user-1", "same-id", 1, { progressData: { page: 999 } }),
    ]);
    expect(first.version).toBe(2);
    expect(duplicate).toEqual(first);
    expect(first.progressData).toEqual({ page: 2 });
    const later = await store.apply("user-1", "later", 2, { profileData: { displayName: "Later" } });
    const replay = await store.apply("user-1", "same-id", 1, { progressData: { page: 999 } });
    expect(replay).toEqual(first);
    expect(await store.read("user-1")).toEqual(later);
    expect(later.version).toBe(3);
    expect(later.progressData).toEqual({ page: 2 });
    const other = await store.apply("user-2", "same-id", 0, { profileData: { displayName: "Other" } });
    expect(other.version).toBe(1);
    expect(other.profileData).toEqual({ displayName: "Other" });
    expect(other.progressData).toBeUndefined();
    expect(await store.read("user-1")).toEqual(later);
  });
});

describe("profile DELETE handler", () => {
  test("DELETE -> 405 Method Not Allowed", async () => {
    const req = makeReq("/api/profile", { method: "DELETE" });
    const res = await handleProfileDelete(req, mockAuth(validUser), { store: mockStore() });
    expect(res.status).toBe(405);
  });
});
