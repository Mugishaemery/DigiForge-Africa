import { Router } from 'express';
import academies from './academies.routes';
import ai from './ai.routes';
import auth from './auth.routes';
import lessons from './lessons.routes';
import missions from './missions.routes';
import passport from './passport.routes';
import progress from './progress.routes';
import teacher from './teacher.routes';

const router = Router();
router.get('/health', (_req, res) => res.json({ status: 'ok', service: 'digiforge-api' }));
router.use('/auth', auth);
router.use('/academies', academies);
router.use('/lessons', lessons);
router.use('/missions', missions);
router.use('/progress', progress);
router.use('/passport', passport);
router.use('/ai', ai);
router.use('/teacher', teacher);

export default router;
