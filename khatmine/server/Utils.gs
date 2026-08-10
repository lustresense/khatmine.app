/**
 * Utils.gs — Helper functions for Khatmine backend
 * 
 * Copy-paste this entire file into the Google Apps Script editor.
 * 
 * Functions:
 *   - getConfig(): Central config reader via PropertiesService
 *   - sanitizeInput(data): Validates and cleans input data
 *   - jsonResponse(data, statusCode): Returns a JSON response object
 *   - checkRateLimit(email, minSeconds, actionType): Rate limit check
 *   - recordRateLimitEntry(email, actionType): Log rate limit hit
 *   - recordSyncTimestamp(email): Updates LastSync after a write
 *   - generateUserSecret(uid): HMAC-SHA256 of uid with SECRET_KEY, hex 32 chars
 *   - verifyHmacSignature(receivedSignature, uid): Compare signatures
 *   - logRateLimit(email, action, reason): Appends a row to RateLimitLog
 *   - cleanupOldData(): Removes stale RateLimitLog (>1 week) and UsersProgress (>1 month)
 *   - logAction(email, action, details): Appends a row to RateLimitLog
 *   - initSheets(): Ensures all 4 sheets exist with correct headers
 */

// ─── Configuration via PropertiesService ─────────────────────────

function getConfig() {
  var props = PropertiesService.getScriptProperties();
  return {
    spreadsheetId: props.getProperty("SPREADSHEET_ID") || "",
    secretKey: props.getProperty("SECRET_KEY") || "",
    firebaseProjectId: props.getProperty("FIREBASE_PROJECT_ID") || "",
    driveFolderId: props.getProperty("DRIVE_FOLDER_ID") || ""
  };
}

function openSpreadsheet() {
  var config = getConfig();
  if (!config.spreadsheetId) {
    throw new Error("SPREADSHEET_ID not set in Script Properties");
  }
  return SpreadsheetApp.openById(config.spreadsheetId);
}

// ─── Sheet Initialization ────────────────────────────────────────

function initSheets() {
  var ss = openSpreadsheet();
  
  var sheets = [
    { name: "UsersProfile", headers: ["Email", "FullName", "TotalPages", "TargetDate", "ProfileType", "CreatedAt", "UpdatedAt"] },
    { name: "UsersProgress", headers: ["Email", "LastSync", "CurrentPage", "ChecklistJSON", "StreakDays", "LastReadDate"] },
    { name: "StoreCatalog", headers: ["ID", "Name", "Description", "ImageURL", "AffiliateURL", "IsActive"] },
    { name: "RateLimitLog", headers: ["Email", "Action", "Timestamp"] }
  ];
  
  for (var i = 0; i < sheets.length; i++) {
    var sheetConfig = sheets[i];
    var sheet = ss.getSheetByName(sheetConfig.name);
    if (!sheet) {
      sheet = ss.insertSheet(sheetConfig.name);
      sheet.appendRow(sheetConfig.headers);
      sheet.setFrozenRows(1);
    }
  }
}

// ─── Rate Limiting & Locking ─────────────────────────────────────

/**
 * Checks if a user is rate-limited.
 * 
 * For 'write' actions: checks UsersProgress.LastSync (column B).
 * For 'read' actions: checks RateLimitLog for most recent entry.
 * 
 * @param {string} email - User email
 * @param {number} minSeconds - Minimum seconds between actions
 * @param {string} actionType - "write" or "read"
 * @return {boolean} true if allowed, false if rate-limited
 */
function checkRateLimit(email, minSeconds, actionType) {
  if (!minSeconds) minSeconds = 10;
  if (!actionType) actionType = "write";
  
  try {
    var ss = openSpreadsheet();
    
    if (actionType === "read") {
      // Check RateLimitLog for most recent entry for this email
      var sheet = ss.getSheetByName("RateLimitLog");
      if (!sheet) return true;
      
      var data = sheet.getDataRange().getValues();
      if (data.length <= 1) return true;
      
      for (var i = data.length - 1; i >= 1; i--) {
        if (data[i][0] === email) {
          var ts = new Date(data[i][2]).getTime();
          if (isNaN(ts)) return true;
          var now = new Date().getTime();
          var diffSeconds = (now - ts) / 1000;
          return diffSeconds >= minSeconds;
        }
      }
      return true;
    } else {
      // Check UsersProgress.LastSync (column B, index 1)
      var sheet = ss.getSheetByName("UsersProgress");
      if (!sheet) return true;
      
      var data = sheet.getDataRange().getValues();
      if (data.length <= 1) return true;
      
      for (var i = data.length - 1; i >= 1; i--) {
        if (data[i][0] === email) {
          var lastSync = new Date(data[i][1]).getTime();
          if (isNaN(lastSync)) return true;
          var now = new Date().getTime();
          var diffSeconds = (now - lastSync) / 1000;
          return diffSeconds >= minSeconds;
        }
      }
      return true;
    }
  } catch (e) {
    Logger.log("checkRateLimit error: " + e.message);
  }
  
  return true;
}

/**
 * Records a rate-limit entry in RateLimitLog.
 * 
 * @param {string} email - User email
 * @param {string} actionType - "read" or "write"
 */
function recordRateLimitEntry(email, actionType) {
  try {
    var ss = openSpreadsheet();
    var sheet = ss.getSheetByName("RateLimitLog");
    if (!sheet) return;
    sheet.appendRow([email, actionType, new Date()]);
  } catch (e) {
    Logger.log("recordRateLimitEntry error: " + e.message);
  }
}

function recordSyncTimestamp(email) {
  try {
    var ss = openSpreadsheet();
    var sheet = ss.getSheetByName("UsersProgress");
    if (!sheet) return;
    
    var data = sheet.getDataRange().getValues();
    var now = new Date();
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] === email) {
        sheet.getRange(i + 1, 2).setValue(now);
        return;
      }
    }
  } catch (e) {
    Logger.log("recordSyncTimestamp error: " + e.message);
  }
}

function acquireLock(timeoutMs) {
  if (!timeoutMs) timeoutMs = 5000;
  try {
    var lock = LockService.getScriptLock();
    lock.waitLock(timeoutMs);
    return true;
  } catch (e) {
    Logger.log("Lock acquisition failed: " + e.message);
    return false;
  }
}

function releaseLock() {
  try {
    LockService.releaseLock();
  } catch (e) {
    // Already released — ignore
  }
}

// ─── HMAC Signature ──────────────────────────────────────────────

/**
 * Generates a per-user secret using HMAC-SHA256 of the Firebase uid
 * with the app SECRET_KEY. Returns first 32 hex characters.
 */
function generateUserSecret(uid) {
  var config = getConfig();
  var key = config.secretKey;
  if (!key) {
    throw new Error("SECRET_KEY not configured");
  }
  
  var signatureBytes = Utilities.computeHmacSha256Signature(uid, key);
  var hex = "";
  for (var i = 0; i < signatureBytes.length; i++) {
    var byte = signatureBytes[i];
    if (byte < 0) byte += 256;
    hex += ("0" + byte.toString(16)).slice(-2);
  }
  
  return hex.substring(0, 32);
}

/**
 * Verifies an HMAC signature sent from the frontend.
 * Recomputes the signature server-side and compares with the received one.
 * 
 * @param {string} receivedSignature - HMAC signature from client
 * @param {string} uid - Firebase user UID
 * @return {boolean} true if signatures match
 */
function verifyHmacSignature(receivedSignature, uid) {
  if (!receivedSignature || !uid) {
    return false;
  }
  
  var expected = generateUserSecret(uid);
  return receivedSignature === expected;
}

// ─── Input Sanitization ──────────────────────────────────────────

function sanitizeInput(data) {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid input data");
  }
  
  var sanitized = {};
  
  if (!data.email || typeof data.email !== "string" || data.email.indexOf("@") === -1) {
    throw new Error("Valid email is required");
  }
  sanitized.email = data.email.trim().toLowerCase();
  
  var allowedActions = ["saveProfile", "loadProfile", "syncProgress", "getProgress", "getCatalog"];
  if (!data.action || allowedActions.indexOf(data.action) === -1) {
    throw new Error("Invalid action. Must be one of: " + allowedActions.join(", "));
  }
  sanitized.action = data.action;
  
  // signature: required for authenticated actions
  if (sanitized.action !== "getCatalog") {
    if (!data.signature || typeof data.signature !== "string") {
      throw new Error("Request signature is required");
    }
    sanitized.signature = data.signature;
  }
  
  if (sanitized.action !== "getCatalog") {
    if (!data.uid || typeof data.uid !== "string") {
      throw new Error("User UID is required for signature verification");
    }
    sanitized.uid = data.uid;
  }
  
  if (sanitized.action !== "getCatalog" && (!data.idToken || typeof data.idToken !== "string")) {
    throw new Error("Firebase ID token is required");
  }
  sanitized.idToken = data.idToken || "";
  
  if (data.action === "saveProfile" && data.profileData) {
    if (typeof data.profileData !== "object") {
      throw new Error("profileData must be an object");
    }
    sanitized.profileData = {
      fullName: String(data.profileData.fullName || "").substring(0, 100),
      totalPages: Math.min(Math.max(parseInt(data.profileData.totalPages) || 604, 1), 1000),
      targetDate: String(data.profileData.targetDate || "").substring(0, 20),
      profileType: String(data.profileData.profileType || "merata").substring(0, 30),
      currentPage: Math.min(Math.max(parseInt(data.profileData.currentPage) || 0, 0), 1000),
      customSlots: Array.isArray(data.profileData.customSlots) ? data.profileData.customSlots : []
    };
  }
  
  if (data.action === "syncProgress" && data.progressData) {
    if (typeof data.progressData !== "object") {
      throw new Error("progressData must be an object");
    }
    // FIX (audit #5): Strict type check — must be object, NOT array or string
    if (typeof data.progressData.checklist !== "object" || data.progressData.checklist === null || Array.isArray(data.progressData.checklist)) {
      throw new Error("checklist must be an object");
    }
    sanitized.progressData = {
      currentPage: Math.min(Math.max(parseInt(data.progressData.currentPage) || 0, 0), 1000),
      checklist: data.progressData.checklist,
      streakDays: parseInt(data.progressData.streakDays) || 0,
      lastReadDate: String(data.progressData.lastReadDate || "").substring(0, 20)
    };
  }
  
  return sanitized;
}

// ─── Response Helper ─────────────────────────────────────────────

function jsonResponse(data, statusCode) {
  if (!statusCode) statusCode = 200;
  
  var response = {
    status: statusCode,
    timestamp: new Date().toISOString()
  };
  
  if (statusCode >= 400) {
    response.error = data || "Unknown error";
  } else {
    response.data = data || null;
  }
  
  return ContentService
    .createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

// ─── Logging ─────────────────────────────────────────────────────

function logAction(email, action, details) {
  try {
    var ss = openSpreadsheet();
    var sheet = ss.getSheetByName("RateLimitLog");
    if (!sheet) return;
    
    var detailStr = String(details || "").substring(0, 200);
    sheet.appendRow([email, action + (detailStr ? " - " + detailStr : ""), new Date()]);
  } catch (e) {
    Logger.log("logAction error: " + e.message);
  }
}

function logRateLimit(email, action, reason) {
  try {
    var ss = openSpreadsheet();
    var sheet = ss.getSheetByName("RateLimitLog");
    if (!sheet) return;
    sheet.appendRow([email, "RATE_LIMITED: " + action + " - " + String(reason || "").substring(0, 150), new Date()]);
  } catch (e) {
    Logger.log("logRateLimit error: " + e.message);
  }
}

// ─── Cleanup ─────────────────────────────────────────────────────

function cleanupOldData() {
  try {
    var ss = openSpreadsheet();
    var now = new Date();
    
    var rlSheet = ss.getSheetByName("RateLimitLog");
    if (rlSheet) {
      var rlData = rlSheet.getDataRange().getValues();
      var rlRowsToDelete = [];
      for (var i = rlData.length - 1; i >= 1; i--) {
        if (rlData[i][2]) {
          var ts = new Date(rlData[i][2]).getTime();
          var daysOld = (now.getTime() - ts) / (1000 * 60 * 60 * 24);
          if (daysOld > 7) {
            rlRowsToDelete.push(i + 1);
          }
        }
      }
      for (var j = 0; j < rlRowsToDelete.length; j++) {
        rlSheet.deleteRow(rlRowsToDelete[j]);
      }
    }
    
    var upSheet = ss.getSheetByName("UsersProgress");
    if (upSheet) {
      var upData = upSheet.getDataRange().getValues();
      var upRowsToDelete = [];
      for (var k = upData.length - 1; k >= 1; k--) {
        if (upData[k][1]) {
          var syncTs = new Date(upData[k][1]).getTime();
          var daysSinceSync = (now.getTime() - syncTs) / (1000 * 60 * 60 * 24);
          if (daysSinceSync > 30) {
            upRowsToDelete.push(k + 1);
          }
        }
      }
      for (var m = 0; m < upRowsToDelete.length; m++) {
        upSheet.deleteRow(upRowsToDelete[m]);
      }
    }
    
    Logger.log("cleanupOldData completed");
  } catch (e) {
    Logger.log("cleanupOldData error: " + e.message);
  }
}

// ─── ONE-TIME SETUP ──────────────────────────────────────────────

/**
 * JALANIN INI SEKALI SAJA dari Apps Script editor (pilih "setup" di dropdown, klik Run).
 * Setelah properti tersimpan, fungsi ini boleh dihapus atau dibiarkan.
 */
function setup() {
  var props = PropertiesService.getScriptProperties();
  
  props.setProperty('SPREADSHEET_ID', 'PASTE_SPREADSHEET_ID_HERE');
  props.setProperty('SECRET_KEY', 'PASTE_RANDOM_SECRET_HERE');
  props.setProperty('FIREBASE_PROJECT_ID', 'PASTE_FIREBASE_PROJECT_ID_HERE');
  props.setProperty('DRIVE_FOLDER_ID', 'PASTE_OPTIONAL_DRIVE_FOLDER_ID_HERE');
  
  Logger.log('Semua properti script berhasil disetel!');
  Logger.log('SPREADSHEET_ID = ' + props.getProperty('SPREADSHEET_ID'));
  Logger.log('SECRET_KEY = ' + props.getProperty('SECRET_KEY'));
  Logger.log('FIREBASE_PROJECT_ID = ' + props.getProperty('FIREBASE_PROJECT_ID'));
  Logger.log('DRIVE_FOLDER_ID = ' + props.getProperty('DRIVE_FOLDER_ID'));
}
