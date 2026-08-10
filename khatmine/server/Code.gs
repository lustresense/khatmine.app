/**
 * Code.gs — Entry point for Khatmine Apps Script backend
 * 
 * Copy-paste this entire file into the Google Apps Script editor.
 * This file must be the one containing doGet(), doPost(), and doOptions().
 * 
 * Endpoints:
 *   GET     /exec  → Health check + sheet initialization
 *   POST    /exec  → JSON body: { action, email, idToken, uid, signature, profileData?, progressData? }
 *   OPTIONS /exec  → CORS preflight (handled automatically)
 * 
 * Supported actions:
 *   - saveProfile    : Save/update user profile in UsersProfile
 *   - loadProfile    : Get user profile from UsersProfile
 *   - syncProgress   : Update progress in UsersProgress (rate-limited, locked)
 *   - getProgress    : Get progress from UsersProgress
 *   - getCatalog     : Get active items from StoreCatalog (public, no auth, no signature)
 * 
 * ─── DEPLOYMENT STEPS ───────────────────────────────────────────
 * 1. Create a new Google Apps Script project at script.google.com
 * 2. Copy ALL .gs files from /server into the editor:
 *    - Code.gs (this file)
 *    - Auth.gs
 *    - Database.gs
 *    - Utils.gs
 * 3. Set Script Properties (Extensions → App Script → Project Settings → Script Properties):
 *    - SPREADSHEET_ID      : Your Google Spreadsheet ID
 *    - SECRET_KEY          : A random secret string (must match serverless proxy SECRET_KEY)
 *    - FIREBASE_PROJECT_ID : Your Firebase project ID
 *    - DRIVE_FOLDER_ID     : (optional) Google Drive folder ID for backups
 * 4. Deploy → New deployment → Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the deployed URL and set APPS_SCRIPT_URL for the serverless proxy
 * 
 * ─── FIRST RUN ──────────────────────────────────────────────────
 * Hit the deployed URL with a GET request. This will auto-create
 * all 4 sheets with correct headers.
 */

// ─── CORS Handler ────────────────────────────────────────────────

/**
 * Legacy wrapper kept so all handlers share one return path.
 * CORS is handled by the web app proxy, not Apps Script.
 * 
 * @param {TextOutput} response - ContentService text output
 * @return {TextOutput} Response
 */
function handleCORS(response) {
  // Apps Script ContentService cannot set custom response headers.
  // Browser-facing headers are handled by the /api/apps-script proxy.
  return response;
}

// ─── OPTIONS Handler (CORS Preflight) ───────────────────────────

/**
 * Kept for compatibility. Public browser traffic should hit /api/apps-script.
 * 
 * @param {Object} e - Apps Script event object
 * @return {TextOutput} Empty response with CORS headers
 */
function doOptions(e) {
  return handleCORS(ContentService.createTextOutput(""));
}

// ─── GET Handler (Health Check + Sheet Init) ─────────────────────

function doGet(e) {
  try {
    var action = e && e.parameter && e.parameter.action ? e.parameter.action : "";

    // Public catalog endpoint via GET — no auth needed
    if (action === "getCatalog") {
      initSheets();
      var items = getCatalog();
      return handleCORS(jsonResponse({ count: items.length, items: items }, 200));
    }

    // Default: health check + sheet init
    initSheets();
    return handleCORS(jsonResponse({
      status: "ok",
      message: "Khatmine API is running",
      version: "2.4.0",
      sheets: ["UsersProfile", "UsersProgress", "StoreCatalog", "RateLimitLog"]
    }, 200));
  } catch (err) {
    return handleCORS(jsonResponse("Health check failed: " + err.message, 500));
  }
}

// ─── POST Handler (Main API Router) ──────────────────────────────

function doPost(e) {
  try {
    var requestBody;
    if (e && e.postData && e.postData.contents) {
      requestBody = JSON.parse(e.postData.contents);
    } else {
      return handleCORS(jsonResponse("Invalid request body", 400));
    }

    var validation = validateRequest(requestBody);
    if (!validation.valid) {
      return handleCORS(jsonResponse(validation.error, 401));
    }

    var tokenData = validation.tokenData;
    var data = validation.sanitizedData;
    var email = data.email;

    if (tokenData) {
      upsertUser(email, tokenData.name, tokenData.picture);
    }

    switch (data.action) {
      case "saveProfile":
        return handleCORS(_handleSaveProfile(email, data.profileData));

      case "loadProfile":
        return handleCORS(_handleLoadProfile(email));

      case "syncProgress":
        return handleCORS(_handleSyncProgress(email, data.progressData));

      case "getProgress":
        return handleCORS(_handleGetProgress(email));

      case "getCatalog":
        return handleCORS(_handleGetCatalog());

      default:
        return handleCORS(jsonResponse("Unknown action: " + data.action, 400));
    }

  } catch (e) {
    Logger.log("doPost error: " + e.message);

    try {
      var email = "unknown";
      var action = "unknown";
      try {
        if (e && e.postData && e.postData.contents) {
          var rb = JSON.parse(e.postData.contents);
          if (rb.email) email = rb.email;
          if (rb.action) action = rb.action;
        }
      } catch (parseErr) {}
      logRateLimit(email, action, "SERVER_ERROR: " + e.message.substring(0, 150));
    } catch (logErr) {}

    var errorMsg = "Internal server error";
    if (e.message.indexOf("Rate limit") !== -1) {
      errorMsg = e.message;
    } else if (e.message.indexOf("busy") !== -1) {
      errorMsg = e.message;
    }
    return handleCORS(jsonResponse(errorMsg, 500));
  }
}

// ─── Action Handlers ─────────────────────────────────────────────

function _handleSaveProfile(email, profileData) {
  if (!profileData) {
    return jsonResponse("profileData is required", 400);
  }
  var result = saveProfile(email, profileData);
  return jsonResponse(result, 200);
}

function _handleLoadProfile(email) {
  var profile = loadProfile(email);
  if (!profile) {
    return jsonResponse({ exists: false, message: "No saved profile found" }, 404);
  }
  return jsonResponse({ exists: true, profile: profile }, 200);
}

function _handleSyncProgress(email, progressData) {
  if (!progressData) {
    return jsonResponse("progressData is required", 400);
  }
  var result = syncProgress(email, progressData);
  return jsonResponse(result, 200);
}

function _handleGetProgress(email) {
  var progress = getProgress(email);
  if (!progress) {
    return jsonResponse({ exists: false, message: "No progress found" }, 404);
  }
  return jsonResponse({ exists: true, progress: progress }, 200);
}

function _handleGetCatalog() {
  var items = getCatalog();
  return jsonResponse({ count: items.length, items: items }, 200);
}
