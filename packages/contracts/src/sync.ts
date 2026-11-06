export type OperationType = 'saveProfile' | 'syncProgress' | 'saveBookmark' | 'deleteBookmark' | 'savePrayerPreferences' | 'deletePrayerPreferences';
export interface BaseOperation<T extends OperationType, P> { readonly type: T; readonly payload: P; readonly timestamp: number; readonly idempotencyKey: string; }
export type SaveProfileOperation = BaseOperation<'saveProfile', SaveProfilePayload>;
export type SyncProgressOperation = BaseOperation<'syncProgress', SyncProgressPayload>;
export type SaveBookmarkOperation = BaseOperation<'saveBookmark', BookmarkPayload>;
export type DeleteBookmarkOperation = BaseOperation<'deleteBookmark', DeleteBookmarkPayload>;
export type SavePrayerPreferencesOperation = BaseOperation<'savePrayerPreferences', PrayerPreferencesPayload>;
export type DeletePrayerPreferencesOperation = BaseOperation<'deletePrayerPreferences', DeletePrayerPreferencesPayload>;
export type Operation = SaveProfileOperation | SyncProgressOperation | SaveBookmarkOperation | DeleteBookmarkOperation | SavePrayerPreferencesOperation | DeletePrayerPreferencesOperation;
export interface SaveProfilePayload { readonly displayName: string; readonly kitabName: string; readonly totalPages: number; readonly currentPage: number; readonly targetMode: 'days' | 'range'; readonly targetDays: number; readonly startDate: string; readonly endDate: string; readonly profileType: 'santri' | 'pekerja' | 'night' | 'merata' | 'custom'; readonly customSlots: Array<{name:string;pages:number}>; readonly planResult: KhatamPlanResult | null; }
export interface SyncProgressPayload { readonly checklist: Record<string, boolean>; readonly cart: Record<string, number>; readonly readerPage: number; readonly bookmarkedPages: number[]; }
export interface KhatamPlanResult { readonly rem:number; readonly days:number; readonly ppd:number; readonly start:string; readonly end:string; readonly schedule:ScheduleDay[]; readonly profile:'santri'|'pekerja'|'night'|'merata'|'custom'; readonly slots:Array<{name:string;p:number}>; }
export interface ScheduleDay { readonly date:string; readonly h:{year:number;month:number;day:number}; readonly ps:number; readonly pe:number; readonly dp:number; readonly sessions:Array<{name:string;pages:number}>; }
export interface BookmarkPayload { readonly accountId:string; readonly page:number; readonly note?:string; readonly createdAt:number; }
export interface DeleteBookmarkPayload { readonly accountId:string; readonly page:number; }
export interface PrayerPreferencesPayload { readonly accountId:string; readonly enabled:boolean; readonly method:string; readonly madhab:'shafi'|'hanafi'; readonly adjustments:Record<string,number>; readonly notifications:Record<string,boolean>; }
export interface SyncEnvelope { readonly accountId:string; readonly operations:Operation[]; readonly version:number; readonly clientTimestamp:number; }
export interface OutboxItem { readonly accountId:string; readonly envelope:SyncEnvelope; readonly retryCount:number; readonly lastAttemptAt:number; readonly status:'pending'|'syncing'|'failed'|'conflict'; }
export function createSyncEnvelope(accountId:string, operations:Operation[], version:number):SyncEnvelope { if(!accountId) throw new Error('accountId is required for SyncEnvelope'); return {accountId,operations,version,clientTimestamp:Date.now()}; }
export function createOutboxItem(accountId:string,envelope:SyncEnvelope):OutboxItem { if(!accountId || envelope.accountId !== accountId) throw new Error('Outbox accountId must match envelope accountId'); return {accountId,envelope,retryCount:0,lastAttemptAt:0,status:'pending'}; }
export function encodeEnvelope(envelope:SyncEnvelope):string { return JSON.stringify(envelope); }
export function decodeEnvelope(json:string):SyncEnvelope { const parsed=JSON.parse(json); if(!parsed.accountId || !Array.isArray(parsed.operations) || typeof parsed.version!=='number') throw new Error('Invalid SyncEnvelope structure'); return parsed as SyncEnvelope; }
export function encodeOutboxItem(item:OutboxItem):string { return JSON.stringify(item); }
export function decodeOutboxItem(json:string):OutboxItem { const parsed=JSON.parse(json); if(!parsed.accountId || !parsed.envelope || parsed.accountId!==parsed.envelope.accountId || typeof parsed.retryCount!=='number') throw new Error('Invalid OutboxItem structure or account scope mismatch'); return parsed as OutboxItem; }
