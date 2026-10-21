import crypto from 'node:crypto';

export interface VerifiedUser {
  uid: string;
  email: string;
  name: string;
  picture: string;
}

export function generateUserSecret(uid: string): string {
  const secret = process.env.SECRET_KEY || '';
  if (!secret) return '';
  return crypto.createHmac('sha256', secret).update(String(uid)).digest('hex').slice(0, 32);
}

export async function verifyRequestAuth(
  req: Request,
  body?: Record<string, unknown>
): Promise<VerifiedUser> {
  const isProduction = process.env.NODE_ENV === 'production';
  const authMode = process.env.AUTH_MODE;
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '';

  if (isProduction && authMode !== 'firebase') {
    throw new Error('Firebase authentication is required in production');
  }

  if (!isProduction && authMode === 'mock') {
    return {
      uid: 'udin-dev-1',
      email: 'udin@gmail.com',
      name: 'Udin',
      picture: '',
    };
  }

  if (authMode !== 'firebase' || !projectId) {
    throw new Error('Firebase authentication is not configured');
  }

  const authHeader = req.headers.get('authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const token = bearer || (typeof body?.idToken === 'string' ? body.idToken : '');
  if (!token) throw new Error('Authentication token required');

  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(token)}`
  );
  if (!res.ok) throw new Error('Invalid or expired Firebase ID token');

  const payload = (await res.json()) as Record<string, unknown>;
  const expiresAt = Number(payload.exp);
  const uid = typeof payload.sub === 'string' ? payload.sub : '';
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (payload.aud !== projectId) throw new Error('Token audience mismatch');
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('Token issuer mismatch');
  }
  if (!Number.isFinite(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) {
    throw new Error('Invalid or expired Firebase ID token');
  }
  if (!uid) throw new Error('Token subject is missing');
  if (!email || (payload.email_verified !== true && payload.email_verified !== 'true')) {
    throw new Error('Token does not contain a verified email');
  }

  return {
    uid,
    email,
    name: typeof payload.name === 'string' ? payload.name : '',
    picture: typeof payload.picture === 'string' ? payload.picture : '',
  };
}
