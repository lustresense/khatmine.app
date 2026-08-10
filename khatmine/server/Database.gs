/**
 * Database.gs — All Google Spreadsheet interactions for Khatmine
 * 
 * Copy-paste this entire file into the Google Apps Script editor.
 * 
 * Functions:
 *   - saveProfile(email, profileData): Upsert into UsersProfile
 *   - loadProfile(email): Get profile from UsersProfile (rate-limited: 3s)
 *   - syncProgress(email, progressData): Update UsersProgress (locked, rate-limited: 10s)
 *   - getProgress(email): Get progress from UsersProgress (rate-limited: 3s)
 *   - getCatalog(): Get all active items from StoreCatalog
 *   - deleteUser(email): Delete all data for a user
 */

// ─── UsersProfile CRUD ───────────────────────────────────────────

function saveProfile(email, profileData) {
  var lockOk = acquireLock(5000);
  if (!lockOk) {
    throw new Error("Server busy. Please try again.");
  }
  
  try {
    var ss = openSpreadsheet();
    var sheet = ss.getSheetByName("UsersProfile");
    if (!sheet) {
      throw new Error("UsersProfile sheet not found");
    }
    
    var data = sheet.getDataRange().getValues();
    var now = new Date();
    var customSlotsStr = Array.isArray(profileData.customSlots)
      ? JSON.stringify(profileData.customSlots)
      : "[]";
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] === email) {
        var row = i + 1;
        if (profileData.fullName) sheet.getRange(row, 2).setValue(profileData.fullName);
        sheet.getRange(row, 3).setValue(profileData.totalPages);
        sheet.getRange(row, 4).setValue(profileData.targetDate);
        sheet.getRange(row, 5).setValue(profileData.profileType);
        sheet.getRange(row, 7).setValue(now);
        
        logAction(email, "saveProfile", "Updated profile");
        return profileData;
      }
    }
    
    sheet.appendRow([
      email,
      profileData.fullName || "",
      profileData.totalPages,
      profileData.targetDate,
      profileData.profileType,
      now,
      now
    ]);
    
    logAction(email, "saveProfile", "Created profile");
    return profileData;
    
  } finally {
    releaseLock();
  }
}

/**
 * Retrieves a user's profile from UsersProfile sheet.
 * Rate-limited: max 1 read per 3 seconds (audit #3 HIGH).
 */
function loadProfile(email) {
  // FIX (audit #3): Rate limit read actions
  if (!checkRateLimit(email, 3, "read")) {
    throw new Error("Rate limit exceeded for reads. Please wait 3 seconds.");
  }
  recordRateLimitEntry(email, "read");
  
  var ss = openSpreadsheet();
  var sheet = ss.getSheetByName("UsersProfile");
  if (!sheet) return null;
  
  var data = sheet.getDataRange().getValues();
  
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === email) {
      return {
        fullName: data[i][1] || "",
        totalPages: data[i][2],
        targetDate: data[i][3] || "",
        profileType: data[i][4] || "merata",
        createdAt: data[i][5],
        updatedAt: data[i][6]
      };
    }
  }
  
  return null;
}

// ─── UsersProgress CRUD ──────────────────────────────────────────

/**
 * Syncs a user's progress data to UsersProgress sheet.
 * FIX (audit #4 HIGH): Rate limit check is INSIDE the lock to prevent race condition.
 */
function syncProgress(email, progressData) {
  var lockOk = acquireLock(5000);
  if (!lockOk) {
    throw new Error("Server busy. Please try again.");
  }
  
  try {
    // FIX (audit #4): Rate limit check inside lock — no gap between check and write
    if (!checkRateLimit(email, 10, "write")) {
      throw new Error("Rate limit exceeded. Please wait 10 seconds between syncs.");
    }
    
    var ss = openSpreadsheet();
    var sheet = ss.getSheetByName("UsersProgress");
    if (!sheet) {
      throw new Error("UsersProgress sheet not found");
    }
    
    var data = sheet.getDataRange().getValues();
    var now = new Date();
    var checklistJson = JSON.stringify(progressData.checklist || {});
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] === email) {
        var row = i + 1;
        sheet.getRange(row, 2).setValue(now);
        sheet.getRange(row, 3).setValue(progressData.currentPage);
        sheet.getRange(row, 4).setValue(checklistJson);
        sheet.getRange(row, 5).setValue(progressData.streakDays || 0);
        sheet.getRange(row, 6).setValue(progressData.lastReadDate || "");
        
        logAction(email, "syncProgress", "Progress updated");
        return {
          currentPage: progressData.currentPage,
          checklist: progressData.checklist,
          streakDays: progressData.streakDays || 0,
          lastReadDate: progressData.lastReadDate || "",
          lastSync: now.toISOString()
        };
      }
    }
    
    sheet.appendRow([
      email,
      now,
      progressData.currentPage,
      checklistJson,
      progressData.streakDays || 0,
      progressData.lastReadDate || ""
    ]);
    
    logAction(email, "syncProgress", "Progress created");
    return {
      currentPage: progressData.currentPage,
      checklist: progressData.checklist,
      streakDays: progressData.streakDays || 0,
      lastReadDate: progressData.lastReadDate || "",
      lastSync: now.toISOString()
    };
    
  } finally {
    releaseLock();
  }
}

/**
 * Retrieves a user's progress from UsersProgress sheet.
 * Rate-limited: max 1 read per 3 seconds (audit #3 HIGH).
 */
function getProgress(email) {
  // FIX (audit #3): Rate limit read actions
  if (!checkRateLimit(email, 3, "read")) {
    throw new Error("Rate limit exceeded for reads. Please wait 3 seconds.");
  }
  recordRateLimitEntry(email, "read");
  
  var ss = openSpreadsheet();
  var sheet = ss.getSheetByName("UsersProgress");
  if (!sheet) return null;
  
  var data = sheet.getDataRange().getValues();
  
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === email) {
      var checklist = {};
      try {
        checklist = JSON.parse(data[i][3] || "{}");
      } catch (e) {
        checklist = {};
      }
      
      return {
        currentPage: data[i][2] || 0,
        checklist: checklist,
        streakDays: data[i][4] || 0,
        lastReadDate: data[i][5] || "",
        lastSync: data[i][1]
      };
    }
  }
  
  return null;
}

// ─── StoreCatalog ────────────────────────────────────────────────

function getCatalog() {
  var ss = openSpreadsheet();
  var sheet = ss.getSheetByName("StoreCatalog");
  if (!sheet) return [];
  
  var data = sheet.getDataRange().getValues();
  var items = [];
  
  for (var i = 1; i < data.length; i++) {
    if (data[i][5] === true || data[i][5] === "TRUE" || data[i][5] === "true") {
      items.push({
        id: data[i][0],
        name: data[i][1],
        description: data[i][2],
        imageUrl: data[i][3],
        affiliateUrl: data[i][4]
      });
    }
  }
  
  return items;
}

// ─── Delete User ─────────────────────────────────────────────────

function deleteUser(email) {
  var lockOk = acquireLock(5000);
  if (!lockOk) {
    throw new Error("Server busy. Please try again.");
  }
  
  try {
    var ss = openSpreadsheet();
    
    var profileSheet = ss.getSheetByName("UsersProfile");
    if (profileSheet) {
      _deleteRowByEmail(profileSheet, email);
    }
    
    var progressSheet = ss.getSheetByName("UsersProgress");
    if (progressSheet) {
      _deleteRowByEmail(progressSheet, email);
    }
    
    logAction(email, "deleteUser", "All user data deleted");
    return true;
    
  } finally {
    releaseLock();
  }
}

// ─── Internal Helpers ────────────────────────────────────────────

function _deleteRowByEmail(sheet, email) {
  var data = sheet.getDataRange().getValues();
  var rowsToDelete = [];
  
  for (var i = data.length - 1; i >= 1; i--) {
    if (data[i][0] === email) {
      rowsToDelete.push(i + 1);
    }
  }
  
  for (var j = 0; j < rowsToDelete.length; j++) {
    sheet.deleteRow(rowsToDelete[j]);
  }
}
