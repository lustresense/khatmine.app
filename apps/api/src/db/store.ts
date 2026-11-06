import { query, dbPool } from "./pool.ts";
import type { AccountSnapshot } from "../routes/sync.ts";

export interface SyncStoreInterface {
  read(accountId: string): Promise<AccountSnapshot | undefined>;
  apply(
    accountId: string,
    requestId: string,
    expectedVersion: number,
    data: { profileData?: Record<string, unknown>; progressData?: Record<string, unknown> }
  ): Promise<AccountSnapshot>;
}

export class PostgresSyncStore implements SyncStoreInterface {
  async read(accountId: string): Promise<AccountSnapshot | undefined> {
    if (!accountId) throw new Error("accountId is required");
    const res = await query(
      "SELECT version, profile_data, progress_data, updated_at FROM users_progress WHERE account_id = $1",
      [accountId]
    );

    if (res.rows.length === 0) return undefined;
    const row = res.rows[0];
    return {
      version: Number(row.version),
      profileData: row.profile_data || undefined,
      progressData: row.progress_data || undefined,
      updatedAt: new Date(row.updated_at).toISOString(),
    };
  }

  async apply(
    accountId: string,
    requestId: string,
    expectedVersion: number,
    data: { profileData?: Record<string, unknown>; progressData?: Record<string, unknown> }
  ): Promise<AccountSnapshot> {
    if (!accountId || !requestId) {
      throw new Error("accountId and requestId are required");
    }

    const existingReq = await query(
      "SELECT result_snapshot FROM sync_requests WHERE account_id = $1 AND request_id = $2",
      [accountId, requestId]
    );
    if (existingReq.rows.length > 0) {
      return existingReq.rows[0].result_snapshot as AccountSnapshot;
    }

    const currentRes = await query(
      "SELECT version, profile_data, progress_data FROM users_progress WHERE account_id = $1 FOR UPDATE",
      [accountId]
    );

    const current = currentRes.rows[0];
    const currentVersion = current ? Number(current.version) : 0;

    if (currentVersion !== expectedVersion) {
      throw new Error("Sync version conflict");
    }

    const nextVersion = currentVersion + 1;
    const nextProfile = Object.assign({}, current ? current.profile_data : {}, data.profileData || {});
    const nextProgress = Object.assign({}, current ? current.progress_data : {}, data.progressData || {});
    const nowIso = new Date().toISOString();

    const snapshot: AccountSnapshot = {
      version: nextVersion,
      profileData: Object.keys(nextProfile).length ? nextProfile : undefined,
      progressData: Object.keys(nextProgress).length ? nextProgress : undefined,
      updatedAt: nowIso,
    };

    if (!current) {
      await query(
        "INSERT INTO users_progress (account_id, version, profile_data, progress_data, updated_at) VALUES ($1, $2, $3, $4, $5)",
        [accountId, nextVersion, JSON.stringify(nextProfile), JSON.stringify(nextProgress), nowIso]
      );
    } else {
      await query(
        "UPDATE users_progress SET version = $2, profile_data = $3, progress_data = $4, updated_at = $5 WHERE account_id = $1 AND version = $6",
        [accountId, nextVersion, JSON.stringify(nextProfile), JSON.stringify(nextProgress), nowIso, currentVersion]
      );
    }

    await query(
      "INSERT INTO sync_requests (account_id, request_id, result_snapshot, created_at) VALUES ($1, $2, $3, $4) ON CONFLICT (account_id, request_id) DO NOTHING",
      [accountId, requestId, JSON.stringify(snapshot), nowIso]
    );

    return snapshot;
  }
}
