import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import { Mission } from '../models/Mission';
import { SkillRecord } from '../models/SkillRecord';
import { Submission } from '../models/Submission';
import { User } from '../models/User';
import { asyncHandler } from '../utils/http';

const router = Router();
router.use(requireAuth, requireRole('teacher', 'admin'));

router.get(
  '/students',
  asyncHandler(async (_req, res) => {
    const [students, subAgg, skillAgg, totalMissions] = await Promise.all([
      User.find({ role: 'student' }).select('name email createdAt').sort({ name: 1 }).lean(),
      Submission.aggregate([{ $group: { _id: '$student', attempts: { $sum: 1 }, lastActive: { $max: '$createdAt' } } }]),
      SkillRecord.aggregate([{ $group: { _id: '$student', skills: { $sum: 1 }, avgScore: { $avg: '$score' } } }]),
      Mission.countDocuments(),
    ]);
    const subs = new Map(subAgg.map((r) => [String(r._id), r]));
    const skills = new Map(skillAgg.map((r) => [String(r._id), r]));
    res.json({
      totalMissions,
      students: students.map((s) => {
        const sub = subs.get(String(s._id));
        const sk = skills.get(String(s._id));
        return {
          id: String(s._id),
          name: s.name,
          email: s.email,
          attempts: sub?.attempts ?? 0,
          skills: sk?.skills ?? 0,
          avgScore: sk ? Math.round(sk.avgScore) : null,
          completion: totalMissions ? Math.round(((sk?.skills ?? 0) / totalMissions) * 100) : 0,
          lastActive: sub?.lastActive ?? null,
        };
      }),
    });
  }),
);

router.get(
  '/missions',
  asyncHandler(async (_req, res) => {
    const [missions, perf, misses] = await Promise.all([
      Mission.find().select('title skill order').sort({ order: 1 }).lean(),
      Submission.aggregate([
        {
          $group: {
            _id: '$mission',
            attempts: { $sum: 1 },
            avgScore: { $avg: '$score' },
            students: { $addToSet: '$student' },
            passedStudents: { $addToSet: { $cond: ['$passed', '$student', null] } },
          },
        },
      ]),
      Submission.aggregate([
        { $unwind: '$feedback' },
        { $match: { 'feedback.correct': false } },
        { $group: { _id: { mission: '$mission', item: '$feedback.label' }, misses: { $sum: 1 } } },
        { $sort: { misses: -1 } },
        { $limit: 300 },
      ]),
    ]);
    const perfMap = new Map(perf.map((r) => [String(r._id), r]));
    const missMap = new Map<string, { label: string; misses: number }[]>();
    for (const m of misses) {
      const key = String(m._id.mission);
      const list = missMap.get(key) ?? [];
      if (list.length < 3) list.push({ label: m._id.item, misses: m.misses });
      missMap.set(key, list);
    }
    res.json({
      missions: missions.map((m) => {
        const p = perfMap.get(String(m._id));
        const students = p ? p.students.length : 0;
        const passed = p ? (p.passedStudents as unknown[]).filter(Boolean).length : 0;
        return {
          id: String(m._id),
          title: m.title,
          skill: m.skill,
          attempts: p?.attempts ?? 0,
          students,
          avgScore: p ? Math.round(p.avgScore) : null,
          passRate: students ? Math.round((passed / students) * 100) : null,
          commonMisses: missMap.get(String(m._id)) ?? [],
        };
      }),
    });
  }),
);

router.get(
  '/students/:id',
  asyncHandler(async (req, res) => {
    const [student, attempts, skills] = await Promise.all([
      User.findById(req.params.id).select('name email').lean(),
      Submission.find({ student: req.params.id })
        .populate('mission', 'title skill')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      SkillRecord.find({ student: req.params.id }).select('skill score verifyCode').lean(),
    ]);
    if (!student) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }
    res.json({
      student: { id: String(student._id), name: student.name, email: student.email },
      skills,
      attempts: attempts.map((a) => ({
        id: String(a._id),
        missionId: String((a.mission as { _id?: unknown })?._id ?? a.mission),
        missionTitle: (a.mission as { title?: string })?.title ?? 'Mission',
        score: a.score,
        passed: a.passed,
        createdAt: a.createdAt,
        missed: (a.feedback ?? []).filter((f: { correct?: boolean | null }) => !f.correct).map((f: { label?: string | null; message?: string | null }) => f.label + ': ' + f.message),
      })),
    });
  }),
);

router.post(
  '/students/:id/note',
  asyncHandler(async (req, res) => {
    const message = String(req.body?.message ?? '').trim().slice(0, 500);
    const missionId = req.body?.missionId ? String(req.body.missionId) : undefined;
    if (!message) {
      res.status(400).json({ message: 'Note message is required' });
      return;
    }
    const teacher = await User.findById(req.user!.id).select('name').lean();
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { teacherNote: { message, from: teacher?.name ?? 'Teacher', missionId, sentAt: new Date() } } },
      { new: true },
    ).select('teacherNote').lean();
    if (!updated) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }
    res.json({ teacherNote: updated.teacherNote });
  }),
);

export default router;
