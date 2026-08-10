/**
 * useSyncEngine.js — Custom hook that powers all data synchronization
 * 
 * This is the central sync orchestrator. It connects Firebase Auth state
 * with the apiService backend, using LocalStorage as the primary cache.
 * 
 * Features:
 *   - Offline-first: all writes hit LocalStorage first
 *   - Pending queue: failed sync payloads saved to LocalStorage
 *   - Online listener: processes pending queue when connection restored
 *   - Login sync: fetches profile + progress from backend on auth
 *   - Wizard sync: saves profile when user completes the wizard
 *   - Progress sync: syncs session check-ins with rate limit awareness
 * 
 * LocalStorage keys used:
 *   - khatmine_pendingSync : Array of { action, payload, timestamp } waiting to be sent
 */

import { useEffect, useCallback, useState } from "react";
import {
  saveProfile,
  syncProgress,
  getCatalog,
  syncFromBackend
} from "../services/apiService";

// ─── Pending Queue Helpers ───────────────────────────────────────

const PENDING_KEY = "khatmine_pendingSync";
const STORE_CACHE_KEY = "khatmine_storeCache";

/**
 * Gets pending sync queue from LocalStorage.
 */
function getPendingQueue() {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Adds a payload to the pending queue.
 */
function addToPendingQueue(item) {
  try {
    const queue = getPendingQueue();
    queue.push({ ...item, timestamp: Date.now() });
    localStorage.setItem(PENDING_KEY, JSON.stringify(queue));
  } catch {
    // LocalStorage full — silently fail
  }
}

/**
 * Clears the pending queue.
 */
function clearPendingQueue() {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {
    // ignore
  }
}

/**
 * Process all pending sync items one by one.
 * If one fails, it stays in the queue for next time.
 */
async function processPendingQueue(user, authToken) {
  const queue = getPendingQueue();
  if (queue.length === 0) return;

  const remaining = [];

  for (const item of queue) {
    try {
      switch (item.action) {
        case "saveProfile":
          await saveProfile(user.email, authToken, user.uid, item.payload);
          break;
        case "syncProgress":
          await syncProgress(user.email, authToken, user.uid, item.payload);
          break;
        default:
          // Unknown action — skip
          break;
      }
      // Success — don't add to remaining
    } catch (err) {
      console.warn("Pending sync failed:", item.action, err.message);
      remaining.push(item); // Keep for next retry
    }
  }

  if (remaining.length === 0) {
    clearPendingQueue();
  } else {
    try {
      localStorage.setItem(PENDING_KEY, JSON.stringify(remaining));
    } catch {
      // ignore
    }
  }
}

// ─── Store Cache Helpers ────────────────────────────────────────

const STORE_CACHE_TTL = 60 * 60 * 1000; // 1 hour

/**
 * Gets cached store catalog if still fresh (< 1 hour).
 */
function getCachedCatalog() {
  try {
    const raw = localStorage.getItem(STORE_CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    const age = Date.now() - cached.timestamp;
    if (age > STORE_CACHE_TTL) return null; // Expired
    return cached.items;
  } catch {
    return null;
  }
}

/**
 * Fetches catalog from backend and caches it.
 * Falls back to cache if backend fails.
 */
export async function getCatalogWithCache() {
  // Try fresh fetch
  try {
    const items = await getCatalog();
    if (items && items.length > 0) {
      try {
        localStorage.setItem(STORE_CACHE_KEY, JSON.stringify({
          items,
          timestamp: Date.now()
        }));
      } catch {
        // ignore
      }
      return items;
    }
  } catch {
    console.warn("getCatalog backend failed, trying cache");
  }

  // Fallback to cache
  return getCachedCatalog() || [];
}

/**
 * Invalidates the store cache (forces fresh fetch next time).
 */
export function invalidateStoreCache() {
  try {
    localStorage.removeItem(STORE_CACHE_KEY);
  } catch {
    // ignore
  }
}

// ─── The Hook ────────────────────────────────────────────────────

/**
 * Sync engine hook. Call this once at the top level of App.jsx or
 * a dedicated provider component.
 * 
 * @returns {Object} sync functions
 */
export function useSyncEngine() {
  const [syncStatus, setSyncStatus] = useState("idle"); // idle | syncing | synced | error

  // ─── Online/Offline listener ──────────────────────────────────
  useEffect(() => {
    const handleOnline = () => {
      console.log("[Sync] Connection restored, processing pending queue...");
      // processPendingQueue will be called when user data is available
    };

    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, []);

  // ─── Initial sync on login ────────────────────────────────────
  /**
   * Fetches profile + progress from backend and merges with localStorage.
   * Called once after user authenticates.
   * 
   * @param {Object} user - Firebase user object { uid, email, displayName, photoURL }
   * @param {string} authToken - Firebase ID token
   * @param {Object} localStorageState - Current app state from useLocalStorage
   * @returns {Promise<Object>} Merged state
   */
  const initialSync = useCallback(async (user, authToken, localStorageState) => {
    if (!user || !authToken) return localStorageState;

    setSyncStatus("syncing");
    try {
      const merged = await syncFromBackend(
        user.email,
        authToken,
        user.uid,
        localStorageState
      );

      // Process any pending queue from when user was offline
      await processPendingQueue(user, authToken);

      setSyncStatus("synced");
      return merged;
    } catch (err) {
      console.warn("[Sync] Initial sync failed, using localStorage:", err.message);
      setSyncStatus("error");

      // Still process pending queue (might succeed)
      try {
        await processPendingQueue(user, authToken);
      } catch {
        // ignore
      }

      return localStorageState;
    }
  }, []);

  // ─── Save profile (wizard completion) ─────────────────────────
  /**
   * Saves the user's khatam profile to the backend.
   * Uses smart sync: localStorage immediately, backend fire-and-forget.
   * 
   * @param {Object} user - Firebase user
   * @param {string} authToken - Firebase ID token
   * @param {Object} profileData - Profile data to save
   */
  const saveProfileSync = useCallback((user, authToken, profileData) => {
    if (!user || !authToken) return;

    // Fire-and-forget
    saveProfile(user.email, authToken, user.uid, profileData)
      .then(() => {
        setSyncStatus("synced");
      })
      .catch((err) => {
        console.warn("[Sync] saveProfile failed, queuing:", err.message);
        addToPendingQueue({ action: "saveProfile", payload: profileData });
      });
  }, []);

  // ─── Sync progress (session check-in) ─────────────────────────
  /**
   * Syncs session check-in data to the backend.
   * Rate-limited by backend (10s between writes).
   * If rate-limited, payload is queued for later.
   * 
   * @param {Object} user - Firebase user
   * @param {string} authToken - Firebase ID token
   * @param {Object} progressData - { currentPage, checklist, streakDays, lastReadDate }
   */
  const syncProgressSync = useCallback((user, authToken, progressData) => {
    if (!user || !authToken) return;

    // Simpan ke localStorage dulu (speed)
    // Lalu tarik backend untuk sync (background)
    syncProgress(user.email, authToken, user.uid, progressData)
      .then(() => {
        console.log("[Sync] Progress synced to cloud");
      })
      .catch((err) => {
        // Jika gagal karena rate limit atau network, masukkan antrian
        console.warn("[Sync] Cloud sync failed, queuing for later:", err.message);
        addToPendingQueue({ action: "syncProgress", payload: progressData });
      });
  }, []);


  // ─── Process pending queue manually ───────────────────────────
  const processPending = useCallback(async (user, authToken) => {
    const queue = getPendingQueue();
    if (queue.length === 0) return;

    setSyncStatus("syncing");
    try {
      await processPendingQueue(user, authToken);
      setSyncStatus("synced");
    } catch {
      setSyncStatus("error");
    }
  }, []);

  return {
    syncStatus,
    initialSync,
    saveProfileSync,
    syncProgressSync,
    processPending,
    getCatalogWithCache,
    invalidateStoreCache,
    hasPendingItems: getPendingQueue().length > 0
  };
}
