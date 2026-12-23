import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { User } from '../models/User';
import { getStudentProgress } from '../services/progress.service';
import { asyncHandler } from '../utils/http';

const router = Router();

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const [progress, user] = await Promise.all([
      getStudentProgress(req.user!.id),
      User.findById(req.user!.id).select('teacherNote').lean(),
    ]);
    res.json({ ...progress, teacherNote: user?.teacherNote ?? null });
  }),
);

router.delete(
  '/note',
  requireAuth,
  asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(req.user!.id, { $unset: { teacherNote: 1 } });
    res.json({ ok: true });
  }),
);

export default router;
