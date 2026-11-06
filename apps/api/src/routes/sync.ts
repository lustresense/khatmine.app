import { env } from "../config/env.ts";
import { dbPool } from "../db/pool.ts";
import { PostgresSyncStore, type SyncStoreInterface } from "../db/store.ts";

export interface AccountSnapshot {
  version: number;
  profileData?: Record<string, unknown>;
  progressData?: Record<string, unknown>;
  updatedAt: string;
}

export class MemorySyncStore implements SyncStoreInterface {
  private accounts = new Map<string, AccountSnapshot>();
  private requests = new Map<string, { requestId: string; result: AccountSnapshot }[]>();

  read(id: string): AccountSnapshot | undefined {
    return this.accounts.get(id);
  }

  async apply(
    accountId: string,
    requestId: string,
    expectedVersion: number,
    data: { profileData?: Record<string, unknown>; progressData?: Record<string, unknown> }
  ): Promise<AccountSnapshot> {
    if (!accountId || !requestId) throw new Error("accountId and requestId are required");
    const history = this.requests.get(accountId) || [];
    const prior = history.find(x => x.requestId === requestId);
    if (prior) return prior.result;

    const current = this.accounts.get(accountId);
    const version = current?.version || 0;
    if (version !== expectedVersion) throw new Error("Sync version conflict");

    const snapshot: AccountSnapshot = {
      version: version + 1,
      ...(current?.profileData ? { profileData: current.profileData } : {}),
      ...(current?.progressData ? { progressData: current.progressData } : {}),
      ...(data.profileData ? { profileData: data.profileData } : {}),
      ...(data.progressData ? { progressData: data.progressData } : {}),
      updatedAt: new Date().toISOString(),
    };

    this.accounts.set(accountId, snapshot);
    this.requests.set(accountId, [...history, { requestId, result: snapshot }]);
    return snapshot;
  }
}

export { MemorySyncStore as SyncStore };
export const syncStore: SyncStoreInterface = dbPool ? new PostgresSyncStore() : new MemorySyncStore();
