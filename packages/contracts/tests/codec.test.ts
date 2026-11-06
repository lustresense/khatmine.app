import { describe, expect, test } from 'bun:test';
import { createBookmark, createKhatamProgress, createOutboxItem, createPrayerPreferences, createSyncEnvelope, decodeBookmark, decodeBookmarks, decodeEnvelope, decodeKhatamProgress, decodeOutboxItem, decodePrayerPreferences, encodeBookmark, encodeBookmarks, encodeEnvelope, encodeKhatamProgress, encodeOutboxItem, encodePrayerPreferences, jsonCodec, type Operation, type SyncEnvelope } from '../src';
const operation:Operation={type:'syncProgress',payload:{checklist:{'day-1':true},cart:{},readerPage:2,bookmarkedPages:[2]},timestamp:10,idempotencyKey:'id-1'};
const validEnvelope=(value:unknown):value is SyncEnvelope=>{if(typeof value!=='object'||value===null)return false;const e=value as Partial<SyncEnvelope>;return typeof e.accountId==='string'&&e.accountId.length>0&&Array.isArray(e.operations)&&typeof e.version==='number';};
describe('JSON codec',()=>{
 test('round trips envelope and account scope',()=>{const e=createSyncEnvelope('uid-A',[operation],1);expect(decodeEnvelope(encodeEnvelope(e))).toEqual(e);});
 test('rejects missing account scope',()=>{expect(()=>createSyncEnvelope('',[operation],1)).toThrow('accountId is required');expect(()=>jsonCodec(validEnvelope,'SyncEnvelope').decode('{"operations":[],"version":1}')).toThrow('Invalid SyncEnvelope structure');});
 test('round trips account-scoped outbox item and rejects mismatch',()=>{const e=createSyncEnvelope('uid-A',[operation],1);const item=createOutboxItem('uid-A',e);expect(decodeOutboxItem(encodeOutboxItem(item))).toEqual(item);expect(()=>createOutboxItem('uid-B',e)).toThrow('must match');});
 test('round trips khatam progress',()=>{const p=createKhatamProgress('uid-A',{currentPage:42,checklist:{day1:true}});expect(decodeKhatamProgress(encodeKhatamProgress(p))).toEqual(p);});
 test('round trips bookmark and collection',()=>{const b=createBookmark('uid-A',23,'Continue here');expect(decodeBookmark(encodeBookmark(b))).toEqual(b);expect(decodeBookmarks(encodeBookmarks([b]))).toEqual([b]);});
 test('validates bookmark page range',()=>{expect(()=>createBookmark('uid-A',605)).toThrow('page must be an integer between 1 and 604');});
 test('round trips prayer preferences',()=>{const p=createPrayerPreferences('uid-A',{madhab:'hanafi',adjustments:{fajr:3},notifications:{fajr:true}});expect(decodePrayerPreferences(encodePrayerPreferences(p))).toEqual(p);});
 test('rejects malformed JSON with typed decoding error',()=>{expect(()=>decodeEnvelope('{')).toThrow();});
});
