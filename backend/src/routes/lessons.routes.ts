import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { Academy } from '../models/Academy';
import { Lesson } from '../models/Lesson';
import { Mission } from '../models/Mission';
import { Progress } from '../models/Progress';
import { emptyStats, missionStatsForStudent } from '../services/progress.service';
import { asyncHandler, HttpError, oid, parseId } from '../utils/http';

const router = Router();
router.use(requireAuth);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const lesson = await Lesson.findById(id).lean();
    if (!lesson) throw new HttpError(404, 'Lesson not found');
    const [academy, missions, done] = await Promise.all([
      Academy.findById(lesson.academy).select('slug title').lean(),
      Mission.find({ lesson: lesson._id }).select('title brief taskType skill difficulty order').sort({ order: 1 }).lean(),
      Progress.exists({ student: oid(req.user!.id), lesson: lesson._id }),
    ]);
    const stats = await missionStatsForStudent(req.user!.id, missions.map((m) => String(m._id)));
    res.json({
      lesson: {
        id: String(lesson._id),
        title: lesson.title,
        summary: lesson.summary,
        objectives: lesson.objectives,
        minutes: lesson.minutes,
        blocks: lesson.blocks,
      },
      academy: { slug: academy?.slug ?? '', title: academy?.title ?? '' },
      completed: !!done,
      missions: missions.map((m) => ({
        id: String(m._id),
        title: m.title,
        brief: m.brief,
        taskType: m.taskType,
        skill: m.skill,
        difficulty: m.difficulty,
        lessonId: id,
        stats: stats.get(String(m._id)) ?? emptyStats,
      })),
    });
  }),
);

router.post(
  '/:id/complete',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!(await Lesson.exists({ _id: id }))) throw new HttpError(404, 'Lesson not found');
    await Progress.updateOne(
      { student: oid(req.user!.id), lesson: oid(id) },
      { $setOnInsert: { completedAt: new Date() } },
      { upsert: true },
    );
    res.json({ completed: true });
  }),
);

export default router;
