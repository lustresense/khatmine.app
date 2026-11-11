import type { VerifiedUser } from "../middleware/auth.ts";
import { syncStore, type SyncStoreInterface, type AccountSnapshot } from "../routes/sync.ts";

export interface ProfileHandlerDeps {
  store: SyncStoreInterface;
}

const MAX_BODY = 65536;

function err(status: number, error: string): Response {
  return Response.json({ status, error }, { status });
}

function isJsonContentType(req: Request): boolean {
  const ct = req.headers.get("content-type") || "";
  const mediaType = ct.toLowerCase().split(";")[0].trim();
  return mediaType === "application/json";
}

async function readBoundedBytes(req: Request): Promise<Uint8Array> {
  const len = req.headers.get("content-length");
  if (len && parseInt(len, 10) > MAX_BODY) throw new Error("Payload too large");
  const reader = req.body?.getReader();
  if (!reader) return new Uint8Array(0);
  let total = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > MAX_BODY) {
        reader.cancel();
        throw new Error("Payload too large");
      }
      chunks.push(value);
    }
  } catch (e) {
    if (e instanceof Error && e.message !== "Payload too large") {
      reader.cancel();
    }
    throw e;
  }
  const buf = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) { buf.set(c, off); off += c.length; }
  return buf;
}

export async function handleProfileGet(
  request: Request,
  authenticate: () => Promise<VerifiedUser>,
  deps: ProfileHandlerDeps = { store: syncStore }
): Promise<Response> {
  let user: VerifiedUser;
  try { user = await authenticate(); }
  catch { return err(401, "Unauthorized"); }

  let snapshot: AccountSnapshot | undefined;
  try { snapshot = await deps.store.read(user.uid); }
  catch { return err(503, "Service unavailable"); }

  if (!snapshot?.profileData) {
    return Response.json({ status: 404, data: { exists: false, profile: null } }, { status: 404 });
  }
  return Response.json({ status: 200, data: { exists: true, profile: snapshot.profileData } });
}

function isDataObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    && !Object.hasOwn(value, "__proto__") && !Object.hasOwn(value, "constructor")
    && !Object.hasOwn(value, "prototype");
}

function isNonnegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isPageCount(value: unknown): value is number {
  return isNonnegativeNumber(value) && Number.isInteger(value);
}

function isReadingSession(value: unknown): boolean {
  return isDataObject(value) && typeof value.name === "string" && isPageCount(value.pages);
}

// A supplied plan is complete, unlike the optional top-level profile fields.
// Ratios and pages/day can be fractional; page allocations can legitimately be zero.
function isPlanResult(value: unknown, profileTypes: string[]): boolean {
  if (!isDataObject(value)) return false;
  if (!isPageCount(value.rem) || !isPageCount(value.days) || value.days < 1
    || !isNonnegativeNumber(value.ppd) || typeof value.start !== "string"
    || typeof value.end !== "string" || typeof value.profile !== "string"
    || !profileTypes.includes(value.profile)) return false;
  if (!Array.isArray(value.slots) || !value.slots.every(slot =>
    isDataObject(slot) && typeof slot.name === "string" && isNonnegativeNumber(slot.p))) return false;
  if (!Array.isArray(value.schedule)) return false;
  return value.schedule.every(day => {
    if (!isDataObject(day) || typeof day.date !== "string" || !isDataObject(day.h)) return false;
    const h = day.h;
    return isPageCount(h.year) && isPageCount(h.month) && h.month >= 1 && h.month <= 12
      && isPageCount(h.day) && h.day >= 1 && h.day <= 30
      && isPageCount(day.ps) && isPageCount(day.pe) && isPageCount(day.dp)
      && Array.isArray(day.sessions) && day.sessions.every(isReadingSession);
  });
}

function validateProfilePutPayload(body: unknown, user: VerifiedUser): { uid: string; email: string; profileData: Record<string, unknown> } | Response {
  if (!body || typeof body !== "object" || Array.isArray(body)) return err(400, "Invalid payload");
  const p = body as Record<string, unknown>;
  const allowedRootKeys = new Set(["uid", "email", "profileData"]);
  for (const key of Object.keys(p)) {
    if (!allowedRootKeys.has(key)) return err(400, "Invalid payload");
  }
  const uid = p.uid;
  if (typeof uid !== "string" || uid !== user.uid) return err(400, "Invalid uid");
  const email = p.email;
  if (typeof email !== "string" || email.toLowerCase() !== user.email.toLowerCase()) return err(400, "Invalid email");
  const profileData = p.profileData;
  if (profileData === undefined || typeof profileData !== "object" || Array.isArray(profileData) || profileData === null) return err(400, "Invalid profile data");
  const pd = profileData as Record<string, unknown>;
  // JSON objects inherit __proto__/constructor; only own keys are input.
  if (Object.hasOwn(pd, "__proto__") || Object.hasOwn(pd, "constructor")) {
    return err(400, "Invalid profile data");
  }
  // Validate scheduler-compatible schema fields only if present (bounded, no extra keys at root)
  const validProfileTypes = ["santri", "pekerja", "night", "merata", "custom"];
  
  if (typeof pd.displayName !== "undefined" && typeof pd.displayName !== "string") return err(400, "Invalid profile data");
  if (typeof pd.kitabName !== "undefined" && typeof pd.kitabName !== "string") return err(400, "Invalid profile data");
  if (typeof pd.totalPages !== "undefined" && (typeof pd.totalPages !== "number" || !Number.isInteger(pd.totalPages) || pd.totalPages < 1)) return err(400, "Invalid profile data");
  if (typeof pd.currentPage !== "undefined" && (typeof pd.currentPage !== "number" || !Number.isInteger(pd.currentPage) || pd.currentPage < 0)) return err(400, "Invalid profile data");
  if (typeof pd.targetMode !== "undefined" && !["days", "range"].includes(pd.targetMode as string)) return err(400, "Invalid profile data");
  if (typeof pd.targetDays !== "undefined" && (pd.targetDays !== null && (typeof pd.targetDays !== "number" || !Number.isInteger(pd.targetDays) || pd.targetDays < 1))) return err(400, "Invalid profile data");
  if (typeof pd.startDate !== "undefined" && pd.startDate !== null && typeof pd.startDate !== "string") return err(400, "Invalid profile data");
  if (typeof pd.endDate !== "undefined" && pd.endDate !== null && typeof pd.endDate !== "string") return err(400, "Invalid profile data");
  if (typeof pd.profileType !== "undefined" && !validProfileTypes.includes(pd.profileType as string)) return err(400, "Invalid profile data");
  if (typeof pd.customSlots !== "undefined"
    && (!Array.isArray(pd.customSlots) || !pd.customSlots.every(isReadingSession))) {
    return err(400, "Invalid profile data");
  }
  if (typeof pd.planResult !== "undefined" && pd.planResult !== null
    && !isPlanResult(pd.planResult, validProfileTypes)) {
    return err(400, "Invalid profile data");
  }
  return { uid, email, profileData: pd };
}

export async function handleProfilePut(
  request: Request,
  authenticate: () => Promise<VerifiedUser>,
  deps: ProfileHandlerDeps = { store: syncStore }
): Promise<Response> {
  let user: VerifiedUser;
  try { user = await authenticate(); }
  catch { return err(401, "Unauthorized"); }

  if (!isJsonContentType(request)) return err(415, "Unsupported media type");

  let raw: Uint8Array;
  try { raw = await readBoundedBytes(request); }
  catch { return err(413, "Payload too large"); }

  let body: unknown;
  try {
    if (raw.length === 0) return err(400, "Invalid payload");
    body = JSON.parse(new TextDecoder().decode(raw));
  }
  catch { return err(400, "Invalid payload"); }

  const valid = validateProfilePutPayload(body, user);
  if (valid instanceof Response) return valid;

  let version = 0;
  try { version = (await deps.store.read(user.uid))?.version || 0; }
  catch { return err(503, "Service unavailable"); }

  try {
    const snapshot = await deps.store.apply(user.uid, crypto.randomUUID(), version, { profileData: valid.profileData });
    return Response.json({ status: 200, data: { profile: snapshot.profileData } });
  } catch (e) {
    if (e instanceof Error && e.message === "Sync version conflict") {
      return err(409, "Version conflict");
    }
    return err(503, "Service unavailable");
  }
}

export async function handleProfileDelete(
  request: Request,
  authenticate: () => Promise<VerifiedUser>,
  deps: ProfileHandlerDeps = { store: syncStore }
): Promise<Response> {
  try { await authenticate(); }
  catch { return err(401, "Unauthorized"); }
  return err(405, "Method Not Allowed");
}
