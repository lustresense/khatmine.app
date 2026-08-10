/**
 * apiService.js — Sync layer between frontend localStorage and Apps Script backend
 * 
 * This is the ONLY file that communicates with the backend.
 * All data sync goes through here.
 * 
 * Trade-off: Each call makes a network request (~500ms-2s latency due to Apps Script).
 * We minimize calls by caching in localStorage and only syncing on meaningful events.
 * 
 * Security: All authenticated actions include an HMAC signature generated from
 * the user's Firebase UID and the app SECRET_KEY. The backend verifies this signature
 * before processing the request. getCatalog is public — no signature needed.
 * 
 * Setup required:
 * 1. Deploy Apps Script as Web App (see /server/Code.gs deployment steps)
 * 2. Set APPS_SCRIPT_URL for the serverless proxy
 * 3. Set SECRET_KEY on the proxy to match your Apps Script Properties SECRET_KEY
 */

import { generateUserSecret } from "../utils/crypto";

const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

const API_ENDPOINT = import.meta.env.VITE_API_PROXY_URL || "/api/apps-script";
const CLIENT_SECRET_KEY = import.meta.env.DEV ? SECRET_KEY || "" : "";

function appendQuery(url, params) {
  const query = new URLSearchParams(params).toString();
  if (!query) return url;
  return `${url}${url.includes("?") ? "&" : "?"}${query}`;
}

async function readJsonResponse(response) {
  const text = await response.text();
  let json;

  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    const error = new Error(`Backend returned invalid JSON (${response.status})`);
    error.status = response.status;
    throw error;
  }

  const backendStatus = Number(json.status || response.status);
  if (!response.ok || backendStatus >= 400) {
    const error = new Error(json.error || `Backend error (${backendStatus})`);
    error.status = backendStatus;
    throw error;
  }

  return json.data ?? json;
}

async function fetchApi(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options
  });
  return readJsonResponse(response);
}

/**
 * Core function: sends a POST request to the Apps Script backend.
 * 
 * For authenticated actions, the serverless proxy signs the request before it
 * forwards to Apps Script. Local Vite dev can sign client-side as a fallback.
 * 
 * @param {Object} params
 * @param {string} params.email - User email (from Firebase Auth)
 * @param {string} [params.idToken] - Firebase ID token (from getIdToken())
 * @param {string} [params.uid] - Firebase user UID (for HMAC signature)
 * @param {string} params.action - One of: "saveProfile", "loadProfile", "syncProgress", "getProgress", "getCatalog"
 * @param {Object} [params.profileData] - Profile data (for saveProfile)
 * @param {Object} [params.progressData] - Progress data (for syncProgress)
 * @returns {Promise<Object>} Response data from server
 */
async function postToAppsScript({ email, idToken, uid, action, profileData, progressData }) {
  const body = {
    email,
    action
  };

  // Authenticated actions need uid and idToken. In production the same-origin
  // proxy injects the HMAC signature server-side. Local Vite dev can still sign
  // client-side when VITE_SECRET_KEY is present.
  if (action !== "getCatalog") {
    if (!uid) {
      throw new Error("User UID is required for authenticated actions");
    }
    body.uid = uid;
    if (idToken) body.idToken = idToken;

    if (CLIENT_SECRET_KEY) {
      body.signature = await generateUserSecret(uid);
    }
  }

  if (profileData) body.profileData = profileData;
  if (progressData) body.progressData = progressData;

  return fetchApi(API_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

// ─── Public API ──────────────────────────────────────────────────

/**
 * Saves the user's profile (khatam configuration) to the backend.
 * Call this after the user completes the wizard (Step 3 → Step 4).
 * 
 * @param {string} email
 * @param {string} idToken
 * @param {string} uid - Firebase user UID
 * @param {Object} profileData - { fullName, totalPages, targetDate, profileType, currentPage, customSlots }
 * @returns {Promise<Object>}
 */
export async function saveProfile(email, idToken, uid, profileData) {
  return postToAppsScript({ email, idToken, uid, action: "saveProfile", profileData });
}

/**
 * Loads the user's saved profile from the backend.
 * Call this on first load after authentication.
 * 
 * @param {string} email
 * @param {string} idToken
 * @param {string} uid - Firebase user UID
 * @returns {Promise<Object|null>} Profile data or null
 */
export async function loadProfile(email, idToken, uid) {
  try {
    const result = await postToAppsScript({ email, idToken, uid, action: "loadProfile" });
    return result.profile || null;
  } catch (e) {
    if (e.status === 404 || e.message.includes("404")) return null;
    throw e;
  }
}

/**
 * Syncs the user's progress (session check-in data) to the backend.
 * Call this whenever the user checks/unchecks a session.
 * Rate-limited: max 1 sync per 10 seconds per user.
 * 
 * @param {string} email
 * @param {string} idToken
 * @param {string} uid - Firebase user UID
 * @param {Object} progressData - { currentPage, checklist, streakDays, lastReadDate }
 * @returns {Promise<Object>}
 */
export async function syncProgress(email, idToken, uid, progressData) {
  return postToAppsScript({
    email,
    idToken,
    uid,
    action: "syncProgress",
    progressData
  });
}

/**
 * Loads the user's progress from the backend.
 * Call this on first load after authentication.
 * 
 * @param {string} email
 * @param {string} idToken
 * @param {string} uid - Firebase user UID
 * @returns {Promise<Object|null>} Progress data or null
 */
export async function getProgress(email, idToken, uid) {
  try {
    const result = await postToAppsScript({ email, idToken, uid, action: "getProgress" });
    return result.progress || null;
  } catch (e) {
    if (e.status === 404 || e.message.includes("404")) return null;
    throw e;
  }
}

/**
 * Gets the affiliate product catalog.
 * PUBLIC endpoint — uses plain GET to bypass auth entirely.
 * Uses the same-origin proxy to avoid browser CORS issues.
 *
 * @returns {Promise<Array>} Array of catalog items
 */
export async function getCatalog() {
  try {
    // Use GET so Apps Script's doGet() handles it — no auth, no secretKey needed
    const data = await fetchApi(appendQuery(API_ENDPOINT, { action: "getCatalog" }), {
      method: "GET"
    });
    return data.items || (Array.isArray(data) ? data : []);
  } catch (e) {
    console.warn("getCatalog failed:", e.message);
    return [];
  }
}

/**
 * Full sync: loads data from backend and merges with localStorage.
 * Backend data takes priority (it's the source of truth).
 * 
 * @param {string} email
 * @param {string} idToken
 * @param {string} uid - Firebase user UID
 * @param {Object} localStorageState - Current state from localStorage
 * @returns {Promise<Object>} Merged state object
 */
export async function syncFromBackend(email, idToken, uid, localStorageState) {
  const [savedProfile, savedProgress] = await Promise.all([
    loadProfile(email, idToken, uid),
    getProgress(email, idToken, uid)
  ]);

  const merged = { ...localStorageState };

  if (savedProfile) {
    merged.kitabName = savedProfile.fullName || merged.kitabName;
    merged.totalPages = savedProfile.totalPages || merged.totalPages;
    merged.currentPage = savedProfile.currentPage !== undefined
      ? savedProfile.currentPage
      : merged.currentPage;
    merged.targetDate = savedProfile.targetDate || merged.targetDate;
    merged.profileId = savedProfile.profileType || merged.profileId;
  }

  if (savedProgress) {
    merged.checked = savedProgress.checklist || {};
    merged.currentPage = savedProgress.currentPage || merged.currentPage;
    merged.streakDays = savedProgress.streakDays || 0;
  }

  return merged;
}

/**
 * Smart sync: saves to localStorage immediately, then syncs to backend.
 * Fire-and-forget for the backend call — doesn't block the UI.
 * 
 * @param {string} email
 * @param {string} idToken
 * @param {string} uid - Firebase user UID
 * @param {Function} saveFn - Function that saves to localStorage (sync)
 * @param {Function} backendFn - Function that sends to backend (async)
 */
export function smartSync(email, idToken, uid, saveFn, backendFn) {
  saveFn();

  if (email && idToken && uid) {
    backendFn().catch((err) => {
      console.warn("Background sync failed (non-critical):", err.message);
    });
  }
}

export default {
  saveProfile,
  loadProfile,
  syncProgress,
  getProgress,
  getCatalog,
  syncFromBackend,
  smartSync
};
