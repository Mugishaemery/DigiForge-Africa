import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { Academy } from '../models/Academy';
import { Lesson } from '../models/Lesson';
import { Mission } from '../models/Mission';
import { Progress } from '../models/Progress';
import { emptyStats, missionStatsForStudent } from '../services/progress.service';
import { asyncHandler, HttpError, oid } from '../utils/http';

const router = Router();

// Public: used by the landing page and the dashboard.
router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [academies, lessonCounts, missionCounts] = await Promise.all([
      Academy.find().sort({ order: 1 }).lean(),
      Lesson.aggregate([{ $group: { _id: '$academy', n: { $sum: 1 } } }]),
      Mission.aggregate([{ $group: { _id: '$academy', n: { $sum: 1 } } }]),
    ]);
    const lc = new Map(lessonCounts.map((r) => [String(r._id), r.n as number]));
    const mc = new Map(missionCounts.map((r) => [String(r._id), r.n as number]));
    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    res.json({
      academies: academies.map((a) => ({
        id: String(a._id),
        slug: a.slug,
        title: a.title,
        tagline: a.tagline,
        icon: a.icon,
        description: a.description,
        level: a.level,
        lessonCount: lc.get(String(a._id)) ?? 0,
        missionCount: mc.get(String(a._id)) ?? 0,
      })),
    });
  }),
);

router.get(
  '/:slug',
  requireAuth,
  asyncHandler(async (req, res) => {
    const academy = await Academy.findOne({ slug: req.params.slug }).lean();
    if (!academy) throw new HttpError(404, 'Academy not found');
    const [lessons, missions] = await Promise.all([
      Lesson.find({ academy: academy._id }).select('slug title summary minutes order').sort({ order: 1 }).lean(),
      Mission.find({ academy: academy._id }).select('title brief taskType skill difficulty lesson order').sort({ order: 1 }).lean(),
    ]);
    const [done, stats] = await Promise.all([
      Progress.find({ student: oid(req.user!.id), lesson: { $in: lessons.map((l) => l._id) } }).select('lesson').lean(),
      missionStatsForStudent(req.user!.id, missions.map((m) => String(m._id))),
    ]);
    const doneSet = new Set(done.map((d) => String(d.lesson)));
    res.json({
      academy: {
        id: String(academy._id),
        slug: academy.slug,
        title: academy.title,
        tagline: academy.tagline,
        icon: academy.icon,
        description: academy.description,
        level: academy.level,
        lessonCount: lessons.length,
        missionCount: missions.length,
      },
      lessons: lessons.map((l) => ({
        id: String(l._id),
        slug: l.slug,
        title: l.title,
        summary: l.summary,
        minutes: l.minutes,
        order: l.order,
        completed: doneSet.has(String(l._id)),
      })),
      missions: missions.map((m) => ({
        id: String(m._id),
        title: m.title,
        brief: m.brief,
        taskType: m.taskType,
        skill: m.skill,
        difficulty: m.difficulty,
        lessonId: m.lesson ? String(m.lesson) : null,
        stats: stats.get(String(m._id)) ?? emptyStats,
      })),
    });
  }),
);

export default router;
