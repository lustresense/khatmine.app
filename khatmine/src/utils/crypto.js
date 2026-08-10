/**
 * crypto.js — HMAC-SHA256 signature generation using Web Crypto API
 * 
 * Mirrors the server's generateUserSecret logic:
 *   server: HMAC-SHA256(uid, SECRET_KEY) → hex[0:32]
 * 
 * The frontend computes the same signature so the backend can verify
 * the request hasn't been tampered with.
 * 
 * Trade-off: The SECRET_KEY lives in the client bundle (.env.local at build time).
 * This is NOT a zero-knowledge scheme — a determined attacker with access to the
 * bundled JS could extract it. But it prevents casual tampering and replay attacks
 * from unauthorized clients. Combined with Firebase token validation, this adds
 * a meaningful second layer.
 */

const SECRET_KEY = import.meta.env.VITE_SECRET_KEY || "";

/**
 * Converts an ArrayBuffer to a hex string.
 * 
 * @param {ArrayBuffer} buffer
 * @returns {string} Lowercase hex string
 */
function bufferToHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Generates an HMAC-SHA256 signature of the given message using the app SECRET_KEY.
 * Returns first 32 hex characters (matches server's generateUserSecret output).
 * 
 * @param {string} message - The message to sign (typically the Firebase uid)
 * @returns {Promise<string>} 32-character hex signature
 */
async function signHmac(message) {
  if (!SECRET_KEY) {
    throw new Error("VITE_SECRET_KEY is not set. Cannot generate HMAC signature.");
  }

  const encoder = new TextEncoder();
  const keyData = encoder.encode(SECRET_KEY);
  const messageData = encoder.encode(message);

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: { name: "SHA-256" } },
    false,
    ["sign"]
  );

  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    cryptoKey,
    messageData
  );

  return bufferToHex(signatureBuffer).substring(0, 32);
}

/**
 * Generates the HMAC signature for a user's request.
 * Signs the Firebase uid using the app SECRET_KEY.
 * 
 * This matches the server's generateUserSecret(uid) output exactly.
 * 
 * @param {string} uid - Firebase user UID
 * @returns {Promise<string>} 32-character hex signature
 */
export async function generateUserSecret(uid) {
  return signHmac(uid);
}

export default { generateUserSecret };
