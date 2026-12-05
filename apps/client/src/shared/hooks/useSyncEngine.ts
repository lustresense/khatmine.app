'use client';

import { useCallback, useRef, useState } from 'react';
import { PRODUCTS } from '../data/products';
import { apiClient, type SaveProfilePayload, type SyncProgressPayload } from '../services/apiClient';
import type { AuthUser, KhatmineState, ProductItem, SyncQueueItem, SyncStatus, AuthMode } from '../types';
import { getPendingKey, getStateKey } from '../utils/storage';

const STORE_CACHE_KEY = 'khatmine_storeCache';
const STORE_CACHE_TTL = 60 * 60 * 1000; // 1 hour

function getPendingQueue(authMode: AuthMode, uid?: string): SyncQueueItem[] {
  try {
    const raw = localStorage.getItem(getPendingKey(authMode, uid));
    return raw ? (JSON.parse(raw) as SyncQueueItem[]) : [];
  } catch {
    return [];
  }
}

function addToPendingQueue(authMode: AuthMode, uid: string | undefined, item: Omit<SyncQueueItem, 'timestamp'>): void {
  try {
    const queue = getPendingQueue(authMode, uid);
    queue.push({ ...item, timestamp: Date.now() });
    localStorage.setItem(getPendingKey(authMode, uid), JSON.stringify(queue));
  } catch {
    // ignore storage quota errors
  }
}

function setPendingQueue(authMode: AuthMode, uid: string | undefined, items: SyncQueueItem[]): void {
  try {
    if (items.length === 0) {
      localStorage.removeItem(getPendingKey(authMode, uid));
    } else {
      localStorage.setItem(getPendingKey(authMode, uid), JSON.stringify(items));
    }
  } catch {
    // ignore
  }
}

export async function getCatalogWithCache(): Promise<{
  items: ProductItem[];
  source: 'cache' | 'remote' | 'fallback';
}> {
  try {
    const raw = localStorage.getItem(STORE_CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw) as { items: ProductItem[]; timestamp: number };
      if (Date.now() - cached.timestamp < STORE_CACHE_TTL && cached.items?.length > 0) {
        return { items: cached.items, source: 'cache' };
      }
    }
  } catch {
    // Ignore cache parse errors and refresh from the API.
  }

  try {
    const fresh = await apiClient.fetchCatalog();
    if (fresh.length > 0) {
      try {
        localStorage.setItem(
          STORE_CACHE_KEY,
          JSON.stringify({ items: fresh, timestamp: Date.now() })
        );
      } catch {
        // The catalog remains usable if browser storage is unavailable.
      }
      return { items: fresh, source: 'remote' };
    }
  } catch {
    // Continue with the bundled demo catalog.
  }

  return { items: [...PRODUCTS], source: 'fallback' };
}

export function useSyncEngine() {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const queueProcessingRef = useRef(false);

  const processPendingQueue = useCallback(async (user: AuthUser, token: string) => {
    if (queueProcessingRef.current) return false;
    const authMode = 'real';
    const queue = getPendingQueue(authMode, user.uid);
    if (queue.length === 0) return true;
    queueProcessingRef.current = true;
    setSyncStatus('syncing');

    const remaining: SyncQueueItem[] = [];
    try {
      for (const item of queue) {
        try {
          if (item.action === 'saveProfile') {
            await apiClient.saveProfile(user, token, item.payload as unknown as SaveProfilePayload);
          } else if (item.action === 'syncProgress') {
            await apiClient.syncProgress(user, token, item.payload as unknown as SyncProgressPayload);
          }
        } catch {
          remaining.push(item);
        }
      }
      const currentQueue = getPendingQueue(authMode, user.uid);
      const pending = [...remaining, ...currentQueue.slice(queue.length)];
      setPendingQueue(authMode, user.uid, pending);
      setSyncStatus(pending.length === 0 ? 'synced' : 'error');
      return pending.length === 0;
    } finally {
      queueProcessingRef.current = false;
    }
  }, []);

  const initialSync = useCallback(
    async (
      user: AuthUser,
      token: string,
      localState: KhatmineState
    ): Promise<Partial<KhatmineState>> => {
      setSyncStatus('syncing');
      try {
        const queueSynced = await processPendingQueue(user, token);
        const [remoteProfile, remoteProgress] = await Promise.all([
          apiClient.loadProfile(user, token),
          apiClient.loadProgress(user, token),
        ]);

        const merged: Partial<KhatmineState> = {};

        if (remoteProfile) {
          if (remoteProfile.displayName) merged.name = remoteProfile.displayName;
          if (remoteProfile.kitabName) merged.kitab = remoteProfile.kitabName;
          if (remoteProfile.totalPages) merged.total = String(remoteProfile.totalPages);
          if (remoteProfile.currentPage !== undefined) {
            merged.current = String(remoteProfile.currentPage);
          }
          if (remoteProfile.targetMode) merged.mode = remoteProfile.targetMode;
          if (remoteProfile.targetDays) merged.days = String(remoteProfile.targetDays);
          if (remoteProfile.startDate) merged.start = remoteProfile.startDate;
          if (remoteProfile.endDate) merged.end = remoteProfile.endDate;
          if (remoteProfile.profileType) merged.profile = remoteProfile.profileType;
          if (Array.isArray(remoteProfile.customSlots)) {
            merged.custom = remoteProfile.customSlots;
          }
          if (remoteProfile.planResult) {
            merged.result = remoteProfile.planResult;
          }
        } else if (localState.result) {
          // Push existing local guest plan to PostgreSQL on first login
          await apiClient.saveProfile(user, token, {
            displayName: localState.name,
            kitabName: localState.kitab,
            totalPages: Number(localState.total) || 604,
            currentPage: Number(localState.current) || 0,
            targetMode: localState.mode,
            targetDays: Number(localState.days) || localState.result.days,
            startDate: localState.start || localState.result.start,
            endDate: localState.end || localState.result.end,
            profileType: localState.profile,
            customSlots: localState.custom,
            planResult: localState.result,
          });
        }

        if (remoteProgress) {
          if (remoteProgress.checklist && Object.keys(remoteProgress.checklist).length > 0) {
            merged.checked = { ...localState.checked, ...remoteProgress.checklist };
          }
          if (remoteProgress.cart && Object.keys(remoteProgress.cart).length > 0) {
            merged.cart = { ...localState.cart, ...remoteProgress.cart };
          }
        }

        setSyncStatus(queueSynced ? 'synced' : 'error');
        return merged;
      } catch {
        setSyncStatus('error');
        return {};
      }
    },
    [processPendingQueue]
  );

  const syncAccount = useCallback(
    async (
      user: AuthUser,
      tokenPromise: () => Promise<string>,
      profile: SaveProfilePayload,
      progress: SyncProgressPayload
    ): Promise<boolean> => {
      setSyncStatus('syncing');
      try {
        const token = await tokenPromise();
        const results = await Promise.allSettled([
          apiClient.saveProfile(user, token, profile),
          apiClient.syncProgress(user, token, progress),
        ]);
        let success = true;
        if (results[0].status === 'rejected') {
          success = false;
          addToPendingQueue('real', user.uid, { action: 'saveProfile', payload: profile as unknown as Record<string, unknown> });
        }
        if (results[1].status === 'rejected') {
          success = false;
          addToPendingQueue('real', user.uid, { action: 'syncProgress', payload: progress as unknown as Record<string, unknown> });
        }
        setSyncStatus(success ? 'synced' : 'error');
        return success;
      } catch {
        addToPendingQueue('real', user.uid, { action: 'saveProfile', payload: profile as unknown as Record<string, unknown> });
        addToPendingQueue('real', user.uid, { action: 'syncProgress', payload: progress as unknown as Record<string, unknown> });
        setSyncStatus('error');
        return false;
      }
    },
    []
  );

  const saveProfileSync = useCallback(
    (user: AuthUser | null, tokenPromise: () => Promise<string>, payload: SaveProfilePayload) => {
      if (!user) return;
      setSyncStatus('syncing');
      tokenPromise()
        .then((token) => apiClient.saveProfile(user, token, payload))
        .then(() => setSyncStatus('synced'))
        .catch(() => {
          addToPendingQueue('real', user.uid, { action: 'saveProfile', payload: payload as unknown as Record<string, unknown> });
          setSyncStatus('error');
        });
    },
    []
  );

  const syncProgressSync = useCallback(
    (user: AuthUser | null, tokenPromise: () => Promise<string>, payload: SyncProgressPayload) => {
      if (!user) return;
      setSyncStatus('syncing');
      tokenPromise()
        .then((token) => apiClient.syncProgress(user, token, payload))
        .then(() => setSyncStatus('synced'))
        .catch(() => {
          addToPendingQueue('real', user.uid, { action: 'syncProgress', payload: payload as unknown as Record<string, unknown> });
          setSyncStatus('error');
        });
    },
    []
  );

  return {
    syncStatus,
    initialSync,
    saveProfileSync,
    syncProgressSync,
    syncAccount,
    processPendingQueue,
  };
}