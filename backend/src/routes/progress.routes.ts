import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { getStudentProgress } from '../services/progress.service';
import { asyncHandler } from '../utils/http';

const router = Router();

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await getStudentProgress(req.user!.id));
  }),
);

export default router;
