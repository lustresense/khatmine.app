import type { OutboxItem } from '../../../contracts/src/sync';

export interface AccountScopedStorage {
  readonly accountId: string;
  get<T>(store: string, key: string): Promise<T | undefined>;
  put<T>(store: string, key: string, value: T): Promise<void>;
  delete(store: string, key: string): Promise<void>;
  getAll<T>(store: string): Promise<T[]>;
  clear(store: string): Promise<void>;
  close(): Promise<void>;
}

export interface DurableStoragePort {
  forAccount(accountId: string): Promise<AccountScopedStorage>;
  closeAccount(accountId: string): Promise<void>;
}

export interface SyncOutboxPort {
  enqueue(item: OutboxItem): Promise<void>;
  listPending(accountId: string): Promise<OutboxItem[]>;
  remove(accountId: string, idempotencyKey: string): Promise<void>;
  update(item: OutboxItem): Promise<void>;
}

export type DurableStorageAdapterKind = 'indexeddb' | 'sqlite';
