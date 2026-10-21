import { env } from '../config/env.js';
import { query } from '../db/pool.js';

const memoryBuckets = new Map();

/**
 * Checks rate limit per user email and action type ('read' | 'write').
 * Uses in-memory fast check + best-effort PostgreSQL audit logging.
 */
export function createRateLimiter(actionType = 'write') {
  const minSeconds =
    actionType === 'read' ? env.readRateLimitSeconds : env.writeRateLimitSeconds;

  return async function rateLimitMiddleware(req, res, next) {
    const email = req.user?.email || req.body?.email || req.ip || 'anonymous';
    const key = `${email}:${actionType}`;
    const now = Date.now();
    const lastTs = memoryBuckets.get(key) || 0;

    if (now - lastTs < minSeconds * 1000) {
      const waitSec = Math.ceil((minSeconds * 1000 - (now - lastTs)) / 1000);
      query(
        'INSERT INTO rate_limit_log (email, action, details) VALUES ($1, $2, $3)',
        [email, `RATE_LIMITED_${actionType.toUpperCase()}`, `Retry after ${waitSec}s`]
      ).catch(() => {});

      return res.status(429).json({
        status: 429,
        error: `Rate limit exceeded. Please wait ${minSeconds} seconds between ${actionType}s.`,
      });
    }

    memoryBuckets.set(key, now);
    return next();
  };
}
