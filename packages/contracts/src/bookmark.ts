export interface Bookmark {
  readonly accountId: string;
  readonly page: number;
  readonly note?: string;
  readonly createdAt: number;
  readonly updatedAt: number;
}

export function createBookmark(accountId: string, page: number, note?: string): Bookmark {
  if (!accountId) throw new Error('accountId is required');
  if (!Number.isInteger(page) || page < 1 || page > 604) {
    throw new Error('page must be an integer between 1 and 604');
  }
  const now = Date.now();
  return { accountId, page, note, createdAt: now, updatedAt: now };
}

export function encodeBookmark(bookmark: Bookmark): string {
  return JSON.stringify(bookmark);
}

export function decodeBookmark(json: string): Bookmark {
  const parsed = JSON.parse(json);
  if (!parsed.accountId || !Number.isInteger(parsed.page) || parsed.page < 1 || parsed.page > 604) {
    throw new Error('Invalid Bookmark structure');
  }
  return parsed as Bookmark;
}

export function encodeBookmarks(bookmarks: Bookmark[]): string {
  return JSON.stringify(bookmarks);
}

export function decodeBookmarks(json: string): Bookmark[] {
  const parsed = JSON.parse(json);
  if (!Array.isArray(parsed)) throw new Error('Invalid bookmarks structure');
  return parsed.map((item: unknown) => decodeBookmark(JSON.stringify(item)));
}
