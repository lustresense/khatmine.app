import { Router } from 'express';
import { INITIAL_PRODUCTS } from '../db/seed.js';
import { requireAuth } from '../middleware/auth.js';
import { getProfileByEmail, upsertProfileByEmail } from './profile.routes.js';
import { getProgressByEmail, upsertProgressByEmail } from './progress.routes.js';

const router = Router();

/**
 * POST /api/sync
 * Unified action dispatcher supporting both RESTful batch sync and legacy action payloads
 * ({ action: 'saveProfile' | 'loadProfile' | 'syncProgress' | 'getProgress' | 'getCatalog' })
 */
router.post('/', async (req, res, next) => {
  if (req.body?.action === 'getCatalog') {
    return res.status(200).json({
      status: 200,
      data: { count: INITIAL_PRODUCTS.length, items: INITIAL_PRODUCTS },
    });
  }
  return requireAuth(req, res, next);
}, async (req, res) => {
  try {
    const { action, profileData, progressData } = req.body || {};
    const email = req.user.email;
    const uid = req.user.uid;

    switch (action) {
      case 'saveProfile': {
        if (!profileData) {
          return res.status(400).json({ status: 400, error: 'profileData is required' });
        }
        await upsertProfileByEmail(email, uid, profileData);
        const profile = await getProfileByEmail(email);
        return res.status(200).json({ status: 200, data: profile });
      }
      case 'loadProfile': {
        const profile = await getProfileByEmail(email);
        if (!profile) {
          return res.status(404).json({ status: 404, data: { exists: false, profile: null } });
        }
        return res.status(200).json({ status: 200, data: { exists: true, profile } });
      }
      case 'syncProgress': {
        if (!progressData) {
          return res.status(400).json({ status: 400, error: 'progressData is required' });
        }
        const progress = await upsertProgressByEmail(email, uid, progressData);
        return res.status(200).json({ status: 200, data: progress });
      }
      case 'getProgress': {
        const progress = await getProgressByEmail(email);
        if (!progress) {
          return res.status(404).json({ status: 404, data: { exists: false, progress: null } });
        }
        return res.status(200).json({ status: 200, data: { exists: true, progress } });
      }
      default: {
        // Full snapshot sync (both profile & progress)
        if (profileData) {
          await upsertProfileByEmail(email, uid, profileData);
        }
        if (progressData) {
          await upsertProgressByEmail(email, uid, progressData);
        }
        const [profile, progress] = await Promise.all([
          getProfileByEmail(email),
          getProgressByEmail(email),
        ]);
        return res.status(200).json({
          status: 200,
          data: { profile, progress },
        });
      }
    }
  } catch (err) {
    return res.status(500).json({ status: 500, error: err.message });
  }
});

export default router;
