import type { VerifiedUser } from "../middleware/auth.ts";
import { syncStore, type SyncStoreInterface, type AccountSnapshot } from "../routes/sync.ts";

export interface ProgressHandlerDeps {
  store: SyncStoreInterface;
}

const MAX_BODY = 65536;
const MAX_REQUEST_ID = 128;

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
  if (!reader) return new Uint8Array(0); // no body -> empty bytes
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

export async function handleProgressGet(
  request: Request,
  authenticate: () => Promise<VerifiedUser>,
  deps: ProgressHandlerDeps = { store: syncStore }
): Promise<Response> {
  let user: VerifiedUser;
  try { user = await authenticate(); }
  catch { return err(401, "Unauthorized"); }

  let snapshot: AccountSnapshot | undefined;
  try { snapshot = await deps.store.read(user.uid); }
  catch { return err(503, "Service unavailable"); }

  if (!snapshot?.progressData) return Response.json({ status: 404, data: { exists: false, progress: null } }, { status: 404 });
  return Response.json({ status: 200, data: { exists: true, progress: snapshot.progressData } });
}

function validateProgressPayload(body: unknown): { progressData: Record<string, unknown>; requestId: string } | Response {
  if (!body || typeof body !== "object" || Array.isArray(body)) return err(400, "Invalid payload");
  const p = body as Record<string, unknown>;
  const progressData = p.progressData;
  if (!progressData || typeof progressData !== "object" || Array.isArray(progressData)) return err(400, "Invalid progress data");
  const requestId = typeof p.requestId === "string" ? p.requestId : crypto.randomUUID();
  if (requestId.length > MAX_REQUEST_ID) return err(400, "Invalid requestId");
  return { progressData: progressData as Record<string, unknown>, requestId };
}

export async function handleProgressPost(
  request: Request,
  authenticate: () => Promise<VerifiedUser>,
  deps: ProgressHandlerDeps = { store: syncStore }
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

  const valid = validateProgressPayload(body);
  if (valid instanceof Response) return valid;

  let version = 0;
  try { version = (await deps.store.read(user.uid))?.version || 0; }
  catch { return err(503, "Service unavailable"); }

  try {
    const snapshot = await deps.store.apply(user.uid, valid.requestId, version, { progressData: valid.progressData });
    return Response.json({ status: 200, data: snapshot.progressData });
  } catch (e) {
    if (e instanceof Error && e.message === "Sync version conflict") {
      return err(409, "Version conflict");
    }
    return err(503, "Service unavailable");
  }
}

function validateSyncPayload(body: unknown, user: VerifiedUser): { accountId: string; requestId: string; expectedVersion: number; profileData?: Record<string, unknown>; progressData?: Record<string, unknown> } | Response {
  if (!body || typeof body !== "object" || Array.isArray(body)) return err(400, "Invalid payload");
  const p = body as Record<string, unknown>;
  const accountId = p.accountId;
  if (typeof accountId !== "string" || accountId !== user.uid) return err(400, "Invalid accountId");
  const requestId = p.requestId;
  if (typeof requestId !== "string" || requestId.length > MAX_REQUEST_ID) return err(400, "Invalid requestId");
  const expectedVersion = p.expectedVersion;
  if (!Number.isInteger(expectedVersion) || expectedVersion < 0) return err(400, "Invalid expectedVersion");
  const profileData = p.profileData;
  if (profileData !== undefined && (typeof profileData !== "object" || Array.isArray(profileData) || profileData === null)) return err(400, "Invalid profile data");
  const progressData = p.progressData;
  if (progressData !== undefined && (typeof progressData !== "object" || Array.isArray(progressData) || progressData === null)) return err(400, "Invalid progress data");
  if ((profileData === undefined || Object.keys(profileData).length === 0) && (progressData === undefined || Object.keys(progressData).length === 0)) return err(400, "No sync data supplied");
  return { accountId, requestId, expectedVersion, profileData: profileData as Record<string, unknown> | undefined, progressData: progressData as Record<string, unknown> | undefined };
}

export async function handleSyncPost(
  request: Request,
  authenticate: () => Promise<VerifiedUser>,
  deps: ProgressHandlerDeps = { store: syncStore }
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

  const valid = validateSyncPayload(body, user);
  if (valid instanceof Response) return valid;

  try {
    const snapshot = await deps.store.apply(valid.accountId, valid.requestId, valid.expectedVersion, { profileData: valid.profileData, progressData: valid.progressData });
    return Response.json({ status: 200, data: snapshot });
  } catch (e) {
    if (e instanceof Error && e.message === "Sync version conflict") {
      return err(409, "Version conflict");
    }
    return err(503, "Service unavailable");
  }
}
