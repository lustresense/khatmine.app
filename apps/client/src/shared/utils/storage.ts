import type { KhatamPlanResult, KhatmineState, AuthMode, ScheduleDay } from "../types";

const MIN_READER_PAGE = 1;
const MAX_READER_PAGE = 604;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isScheduleDay(value: unknown): value is ScheduleDay {
  if (!isRecord(value)) return false;
  const v = value as Record<string, unknown>;
  if (typeof v.date !== "string") return false;
  if (!isRecord(v.h)) return false;
  const h = v.h as Record<string, unknown>;
  if (typeof h.year !== "number" || !Number.isFinite(h.year)) return false;
  if (typeof h.month !== "number" || !Number.isFinite(h.month)) return false;
  if (typeof h.day !== "number" || !Number.isFinite(h.day)) return false;
  if (typeof v.ps !== "number" || !Number.isFinite(v.ps)) return false;
  if (typeof v.pe !== "number" || !Number.isFinite(v.pe)) return false;
  if (typeof v.dp !== "number" || !Number.isFinite(v.dp)) return false;
  if (!Array.isArray(v.sessions)) return false;
  for (const s of v.sessions) {
    if (!isRecord(s)) return false;
    const ss = s as Record<string, unknown>;
    if (typeof ss.name !== "string") return false;
    if (typeof ss.pages !== "number" || !Number.isFinite(ss.pages)) return false;
  }
  return true;
}

function isKhatamResult(value: unknown): value is KhatamPlanResult {
  if (!isRecord(value)) return false;
  const v = value as Record<string, unknown>;
  if (!Array.isArray(v.schedule) || v.schedule.length === 0) return false;
  for (const day of v.schedule) {
    if (!isScheduleDay(day)) return false;
  }
  return true;
}

function sanitizeCheckedMap(value: unknown): KhatmineState["checked"] {
  if (!isRecord(value)) return {};
  const result: KhatmineState["checked"] = {};
  for (const [key, val] of Object.entries(value)) {
    if (typeof val === "boolean") {
      result[key] = val;
    }
  }
  return result;
}

function sanitizeCartMap(value: unknown): KhatmineState["cart"] {
  if (!isRecord(value)) return {};
  const result: KhatmineState["cart"] = {};
  for (const [key, val] of Object.entries(value)) {
    if (typeof val === "number" && Number.isFinite(val)) {
      result[key] = val;
    }
  }
  return result;
}

export function validatePersistedState(value: unknown): Partial<KhatmineState> {
  if (!isRecord(value)) return {};
  const state: Partial<KhatmineState> = { ...value };

  // Validate readerPage
  const page = Number(value.readerPage);
  state.readerPage = Number.isFinite(page)
    ? Math.min(MAX_READER_PAGE, Math.max(MIN_READER_PAGE, Math.trunc(page)))
    : MIN_READER_PAGE;

  // Validate bookmarkedPages
  state.bookmarkedPages = Array.isArray(value.bookmarkedPages)
    ? [...new Set(value.bookmarkedPages.filter((page): page is number =>
        Number.isInteger(page) && page >= MIN_READER_PAGE && page <= MAX_READER_PAGE))]
    : [];

  // Validate result
  state.result = isKhatamResult(value.result) ? value.result : null;

  // Validate checked - sanitize non-boolean values
  state.checked = sanitizeCheckedMap(value.checked);

  // Validate cart - sanitize non-number values
  state.cart = sanitizeCartMap(value.cart);

  // Validate string fields
  if (typeof value.name !== "string") delete state.name;
  if (typeof value.kitab !== "string") delete state.kitab;
  if (typeof value.total !== "string") delete state.total;
  if (typeof value.current !== "string") delete state.current;
  if (typeof value.mode !== "string" || !['days', 'range'].includes(value.mode)) delete state.mode;
  if (typeof value.days !== "string") delete state.days;
  if (value.start !== null && typeof value.start !== "string") delete state.start;
  if (value.end !== null && typeof value.end !== "string") delete state.end;
  if (typeof value.rs !== "string" || !['start', 'end'].includes(value.rs)) delete state.rs;
  if (typeof value.profile !== "string" || !['santri', 'pekerja', 'night', 'merata', 'custom'].includes(value.profile)) delete state.profile;
  if (!Array.isArray(value.custom)) delete state.custom;
  if (typeof value.showSched !== "boolean") delete state.showSched;
  if (typeof value.demoCity !== "string") delete state.demoCity;
  if (typeof value.demoHeading !== "number") delete state.demoHeading;

  return state;
}

export function parsePersistedState(raw: string): Partial<KhatmineState> | null {
  try {
    return validatePersistedState(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export function getStateKey(authMode: AuthMode, uid?: string): string {
  const base = 'khatmine-state';
  if (authMode === 'demo') return base + ':demo';
  if (authMode === 'guest') return base;
  if (!uid || !uid.trim()) throw new Error('Real account requires UID');
  return base + ':' + uid;
}

export function getPendingKey(authMode: AuthMode, uid?: string): string {
  const base = 'khatmine_pendingSync';
  if (authMode === 'demo') return base + ':demo';
  if (authMode === 'guest') return base;
  if (!uid || !uid.trim()) throw new Error('Real account requires UID');
  return base + ':' + uid;
}

export function getCartKey(authMode: AuthMode, uid?: string): string {
  const base = 'khatmine_cart';
  if (authMode === 'demo') return base + ':demo';
  if (authMode === 'guest') return base;
  if (!uid || !uid.trim()) throw new Error('Real account requires UID');
  return base + ':' + uid;
}

export function getCheckedKey(authMode: AuthMode, uid?: string): string {
  const base = 'khatmine_checked';
  if (authMode === 'demo') return base + ':demo';
  if (authMode === 'guest') return base;
  if (!uid || !uid.trim()) throw new Error('Real account requires UID');
  return base + ':' + uid;
}

export function getPreferencesKey(authMode: AuthMode, uid?: string): string {
  const base = 'khatmine_preferences';
  if (authMode === 'demo') return base + ':demo';
  if (authMode === 'guest') return base;
  if (!uid || !uid.trim()) throw new Error('Real account requires UID');
  return base + ':' + uid;
}

export function getBookmarksKey(authMode: AuthMode, uid?: string): string {
  const base = 'khatmine_bookmarks';
  if (authMode === 'demo') return base + ':demo';
  if (authMode === 'guest') return base;
  if (!uid || !uid.trim()) throw new Error('Real account requires UID');
  return base + ':' + uid;
}

export function getProgressKey(authMode: AuthMode, uid?: string): string {
  const base = 'khatmine_progress';
  if (authMode === 'demo') return base + ':demo';
  if (authMode === 'guest') return base;
  if (!uid || !uid.trim()) throw new Error('Real account requires UID');
  return base + ':' + uid;
}
