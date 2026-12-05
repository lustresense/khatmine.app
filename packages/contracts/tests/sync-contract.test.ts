import { describe, expect, test } from 'bun:test';
import { createOutboxItem, createSyncEnvelope, decodeOutboxItem, encodeOutboxItem, type Operation } from '../src';
describe('sync account isolation',()=>{
 test('outbox retains originating UID',()=>{const op:Operation={type:'syncProgress',payload:{checklist:{},cart:{},readerPage:0,bookmarkedPages:[]},timestamp:1,idempotencyKey:'uid-A-op'};const item=createOutboxItem('uid-A',createSyncEnvelope('uid-A',[op],1));const d=decodeOutboxItem(encodeOutboxItem(item));expect(d.accountId).toBe('uid-A');expect(d.envelope.accountId).toBe('uid-A');});
 test('refuses globally scoped queue item',()=>{expect(()=>createSyncEnvelope('',[],1)).toThrow('accountId is required');});
});
