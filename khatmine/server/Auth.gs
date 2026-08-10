/**
 * Auth.gs — Firebase token validation, SECRET_KEY authorization, and HMAC signature verification
 * 
 * Copy-paste this entire file into the Google Apps Script editor.
 * 
 * Functions:
 *   - verifyFirebaseToken(idToken): Verifies a Firebase ID token via Google's API
 *   - validateRequest(requestBody): Full validation pipeline
 *   - upsertUser(email, name, photoURL): Creates or updates user in UsersProfile
 */

// ─── Firebase Token Verification ─────────────────────────────────

function verifyFirebaseToken(idToken) {
  if (!idToken || typeof idToken !== "string") {
    return { valid: false, error: "No token provided" };
  }
  
  try {
    var url = "https://oauth2.googleapis.com/tokeninfo?id_token=" + idToken;
    var response = UrlFetchApp.fetch(url, {
      method: "GET",
      muteHttpExceptions: true
    });
    
    var statusCode = response.getResponseCode();
    
    if (statusCode !== 200) {
      Logger.log("Token verification failed with status: " + statusCode);
      return { valid: false, error: "Invalid or expired token" };
    }
    
    var payload = JSON.parse(response.getContentText());
    
    var config = getConfig();
    if (config.firebaseProjectId && payload.aud !== config.firebaseProjectId) {
      return { valid: false, error: "Token audience mismatch" };
    }
    
    var expectedIssuers = [
      "https://securetoken.google.com/",
      "https://accounts.google.com"
    ];
    var issMatch = false;
    for (var i = 0; i < expectedIssuers.length; i++) {
      if (payload.iss && payload.iss.indexOf(expectedIssuers[i]) === 0) {
        issMatch = true;
        break;
      }
    }
    if (!issMatch) {
      return { valid: false, error: "Invalid token issuer" };
    }
    
    var now = Math.floor(Date.now() / 1000);
    if (payload.exp && now > payload.exp) {
      return { valid: false, error: "Token expired" };
    }
    
    return {
      valid: true,
      email: payload.email || "",
      uid: payload.sub || payload.user_id || "",
      name: payload.name || "",
      picture: payload.picture || ""
    };
    
  } catch (e) {
    Logger.log("verifyFirebaseToken error: " + e.message);
    return { valid: false, error: "Token verification failed" };
  }
}

// ─── Request Validation ──────────────────────────────────────────

function validateRequest(requestBody) {
  // 1. Sanitize input
  var sanitized;
  try {
    sanitized = sanitizeInput(requestBody);
  } catch (e) {
    return { valid: false, error: e.message };
  }
  
  // 2. Skip auth entirely for public actions (getCatalog)
  if (sanitized.action === "getCatalog") {
    return { valid: true, tokenData: null, sanitizedData: sanitized };
  }

  // 3. Verify Firebase token
  var tokenResult = verifyFirebaseToken(sanitized.idToken);
  if (!tokenResult.valid) {
    logRateLimit(sanitized.email, sanitized.action, "Invalid Firebase token");
    return { valid: false, error: tokenResult.error };
  }
  
  // 4. Verify email matches token
  if (sanitized.email !== tokenResult.email.toLowerCase()) {
    logRateLimit(sanitized.email, sanitized.action, "Email mismatch");
    return { valid: false, error: "Email does not match token" };
  }
  
  // 5. Verify HMAC signature (uid signed with SECRET_KEY)
  var uid = sanitized.uid;
  var receivedSignature = sanitized.signature;
  if (!verifyHmacSignature(receivedSignature, uid)) {
    logRateLimit(sanitized.email, sanitized.action, "Invalid HMAC signature");
    return { valid: false, error: "Invalid signature" };
  }
  
  // 6. Rate limit for write actions
  if (sanitized.action === "saveProfile" || sanitized.action === "syncProgress") {
    if (!checkRateLimit(sanitized.email, 10, "write")) {
      logRateLimit(sanitized.email, sanitized.action, "Rate limit exceeded");
      return { valid: false, error: "Rate limit exceeded. Please wait 10 seconds." };
    }
  }
  
  return {
    valid: true,
    tokenData: tokenResult,
    sanitizedData: sanitized
  };
}

// ─── User Record Management ──────────────────────────────────────

function upsertUser(email, name, photoURL) {
  try {
    var ss = openSpreadsheet();
    var sheet = ss.getSheetByName("UsersProfile");
    if (!sheet) return;
    
    var data = sheet.getDataRange().getValues();
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] === email) {
        sheet.getRange(i + 1, 7).setValue(new Date());
        if (name && !data[i][1]) {
          sheet.getRange(i + 1, 2).setValue(name);
        }
        return;
      }
    }
  } catch (e) {
    Logger.log("upsertUser error: " + e.message);
  }
}
