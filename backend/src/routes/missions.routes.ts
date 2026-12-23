import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth';
import { Academy } from '../models/Academy';
import { Lesson } from '../models/Lesson';
import { Mission } from '../models/Mission';
import { SkillRecord } from '../models/SkillRecord';
import { Submission } from '../models/Submission';
import { assessSubmission } from '../services/assessment.service';
import { emptyStats, missionStatsForStudent } from '../services/progress.service';
import { asyncHandler, HttpError, oid, parseId } from '../utils/http';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const missions = await Mission.find().select('title brief taskType skill difficulty lesson academy order').sort({ order: 1 }).lean();
    const stats = await missionStatsForStudent(req.user!.id);
    res.json({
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

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    // rubric is select:false, so answers and tests are never loaded here.
    const mission = await Mission.findById(id).lean();
    if (!mission) throw new HttpError(404, 'Mission not found');
    const [academy, lesson, stats, last] = await Promise.all([
      Academy.findById(mission.academy).select('slug title').lean(),
      mission.lesson ? Lesson.findById(mission.lesson).select('title').lean() : null,
      missionStatsForStudent(req.user!.id, [id]),
      Submission.findOne({ student: oid(req.user!.id), mission: oid(id) }).select('score passed feedback').sort({ createdAt: -1 }).lean(),
    ]);
    res.json({
      mission: {
        id: String(mission._id),
        title: mission.title,
        brief: mission.brief,
        instructions: mission.instructions,
        taskType: mission.taskType,
        skill: mission.skill,
        difficulty: mission.difficulty,
        config: mission.config,
        passScore: mission.passScore,
        hintCount: mission.hints.length,
        academy: { slug: academy?.slug ?? '', title: academy?.title ?? '' },
        lesson: lesson ? { id: String(lesson._id), title: lesson.title } : null,
      },
      stats: stats.get(id) ?? emptyStats,
      lastAttempt: last ? { score: last.score, passed: last.passed, feedback: last.feedback } : null,
    });
  }),
);

const submitSchema = z.object({ answer: z.any().refine((v) => v !== undefined && v !== null, 'is required') });

router.post(
  '/:id/submit',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const { answer } = submitSchema.parse(req.body);
    const mission = await Mission.findById(id).select('+rubric');
    if (!mission) throw new HttpError(404, 'Mission not found');

    const result = assessSubmission(mission.taskType, mission.config, mission.rubric, answer, mission.passScore);

    const studentId = oid(req.user!.id);
    const attempt = (await Submission.countDocuments({ student: studentId, mission: mission._id })) + 1;
    await Submission.create({
      student: studentId,
      mission: mission._id,
      answer,
      score: result.score,
      passed: result.passed,
      attempt,
      feedback: result.feedback,
    });

    let skill: { id: string; skill: string; verifyCode: string; isNew: boolean } | null = null;
    if (result.passed) {
      const existing = await SkillRecord.findOne({ student: studentId, mission: mission._id });
      if (!existing) {
        const created = await SkillRecord.create({
          student: studentId,
          mission: mission._id,
          academy: mission.academy,
          skill: mission.skill,
          score: result.score,
          evidence: result.evidence,
          verifyCode: `DF-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
          achievedAt: new Date(),
        });
        skill = { id: String(created._id), skill: created.skill, verifyCode: created.verifyCode, isNew: true };
      } else {
        if (result.score > existing.score) {
          existing.score = result.score;
          existing.evidence = result.evidence;
          await existing.save();
        }
        skill = { id: String(existing._id), skill: existing.skill, verifyCode: existing.verifyCode, isNew: false };
      }
    }

    res.json({
      score: result.score,
      passed: result.passed,
      passScore: mission.passScore,
      attempt,
      feedback: result.feedback,
      skill,
    });
  }),
);

export default router;
