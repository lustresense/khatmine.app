import crypto from 'node:crypto';
import { env } from '../config/env.js';

/**
 * Generates first 32 hex chars of HMAC-SHA256(uid, SECRET_KEY)
 * Compatible with legacy generateUserSecret(uid)
 */
export function generateUserSecret(uid) {
  if (!env.secretKey) return '';
  return crypto
    .createHmac('sha256', env.secretKey)
    .update(String(uid))
    .digest('hex')
    .slice(0, 32);
}

/**
 * Verifies a Firebase ID token against Google's tokeninfo endpoint.
 * @param {string} idToken
 */
export async function verifyFirebaseIdToken(idToken) {
  const url = `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Invalid or expired Firebase ID token');
  }
  const payload = await res.json();

  if (env.firebaseProjectId && payload.aud !== env.firebaseProjectId) {
    throw new Error('Token audience mismatch');
  }

  const validIssuers = ['https://securetoken.google.com/', 'https://accounts.google.com'];
  const issuerOk = validIssuers.some((prefix) => String(payload.iss || '').startsWith(prefix));
  if (!issuerOk) {
    throw new Error('Invalid token issuer');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.exp && nowSec > Number(payload.exp)) {
    throw new Error('Token expired');
  }

  return {
    uid: payload.sub || payload.user_id || '',
    email: String(payload.email || '').trim().toLowerCase(),
    name: payload.name || '',
    picture: payload.picture || '',
  };
}

/**
 * Express authentication middleware.
 * Supports:
 * 1. Mock Auth mode (`AUTH_MODE=mock` or token === 'mock-token' in development)
 * 2. Bearer Firebase ID token in `Authorization` header or `idToken` in body
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const token = bearerToken || req.body?.idToken || '';

    // Support mock auth in dev or when AUTH_MODE=mock
    if (env.authMode === 'mock' || (env.nodeEnv !== 'production' && token === 'mock-token')) {
      const mockEmail = String(
        req.headers['x-user-email'] || req.body?.email || 'guest@khatmine.app'
      )
        .trim()
        .toLowerCase();
      const mockUid = String(req.headers['x-user-uid'] || req.body?.uid || 'mock-user-1');
      req.user = {
        uid: mockUid,
        email: mockEmail,
        name: String(req.body?.displayName || 'Sahabat Khatmine'),
        picture: '',
      };
      return next();
    }

    if (!token) {
      return res.status(401).json({ status: 401, error: 'Authentication token required' });
    }

    const verified = await verifyFirebaseIdToken(token);
    if (!verified.email) {
      return res.status(401).json({ status: 401, error: 'Token does not contain a valid email' });
    }

    // Optional email match check if email was provided in body
    if (req.body?.email && String(req.body.email).trim().toLowerCase() !== verified.email) {
      return res.status(403).json({ status: 403, error: 'Email does not match authenticated user' });
    }

    // Optional HMAC signature verification if signature is provided and SECRET_KEY is set
    const signature = req.headers['x-khatmine-signature'] || req.body?.signature;
    if (env.secretKey && signature) {
      const expected = generateUserSecret(verified.uid);
      if (signature !== expected) {
        return res.status(403).json({ status: 403, error: 'Invalid request signature' });
      }
    }

    req.user = verified;
    return next();
  } catch (err) {
    return res.status(401).json({
      status: 401,
      error: err instanceof Error ? err.message : 'Authentication failed',
    });
  }
}
