import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth';
import { Lesson } from '../models/Lesson';
import { Mission } from '../models/Mission';
import { Submission } from '../models/Submission';
import { askCoach } from '../services/ai.service';
import { asyncHandler, oid, parseId } from '../utils/http';

const router = Router();

const coachSchema = z.object({
  message: z.string().trim().min(1).max(500),
  missionId: z.string().optional(),
  lessonId: z.string().optional(),
  hintLevel: z.number().int().min(1).max(3).default(1),
  language: z.enum(['en', 'rw']).default('en'),
});

router.post(
  '/coach',
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = coachSchema.parse(req.body);

    // NOTE: the rubric is never selected here, so the model cannot see the answers.
    const mission = data.missionId ? await Mission.findById(parseId(data.missionId)).lean() : null;
    const lessonId = data.lessonId ? parseId(data.lessonId) : mission?.lesson ? String(mission.lesson) : null;
    const lesson = lessonId ? await Lesson.findById(lessonId).lean() : null;

    const last = mission
      ? await Submission.findOne({ student: oid(req.user!.id), mission: mission._id }).sort({ createdAt: -1 }).lean()
      : null;

    const lessonText = lesson
      ? (lesson.blocks as { text?: string; items?: string[] }[])
          .map((b) => [b.text, ...(b.items ?? [])].filter(Boolean).join(' '))
          .join(' ')
          .slice(0, 3000)
      : '';

    const reply = await askCoach({
      message: data.message,
      language: data.language,
      hintLevel: data.hintLevel,
      lesson: lesson
        ? { title: lesson.title, summary: lesson.summary, objectives: lesson.objectives, text: lessonText }
        : null,
      mission: mission
        ? { title: mission.title, brief: mission.brief, instructions: mission.instructions, hints: mission.hints }
        : null,
      lastFeedback: last
        ? last.feedback.map((f) => ({ label: f.label ?? '', correct: !!f.correct, message: f.message ?? '' }))
        : null,
    });
    res.json(reply);
  }),
);

export default router;
