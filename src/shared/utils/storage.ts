import type { KhatamPlanResult, KhatmineState } from '../types';
const MIN_READER_PAGE = 1;
const MAX_READER_PAGE = 604;
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
function isKhatamResult(value: unknown): value is KhatamPlanResult { return isRecord(value) && Array.isArray(value.schedule) && value.schedule.length > 0; }
export function validatePersistedState(value: unknown): Partial<KhatmineState> {
  if (!isRecord(value)) return {};
  const state: Partial<KhatmineState> = { ...value };
  const page = Number(value.readerPage);
  state.readerPage = Number.isFinite(page) ? Math.min(MAX_READER_PAGE, Math.max(MIN_READER_PAGE, Math.trunc(page))) : MIN_READER_PAGE;
  state.bookmarkedPages = Array.isArray(value.bookmarkedPages) ? [...new Set(value.bookmarkedPages.filter((page): page is number => Number.isInteger(page) && page >= MIN_READER_PAGE && page <= MAX_READER_PAGE))] : [];
  state.result = isKhatamResult(value.result) ? value.result : null;
  state.checked = isRecord(value.checked) ? value.checked as KhatmineState['checked'] : {};
  state.cart = isRecord(value.cart) ? value.cart as KhatmineState['cart'] : {};
  return state;
}
export function parsePersistedState(raw: string): Partial<KhatmineState> | null { try { return validatePersistedState(JSON.parse(raw) as unknown); } catch { return null; } }
