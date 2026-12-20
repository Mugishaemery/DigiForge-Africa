import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { Academy } from '../models/Academy';
import { Mission } from '../models/Mission';
import { SkillRecord } from '../models/SkillRecord';
import { User } from '../models/User';
import { asyncHandler, HttpError, oid } from '../utils/http';

const router = Router();

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const [user, records, academies] = await Promise.all([
      User.findById(req.user!.id).select('name').lean(),
      SkillRecord.find({ student: oid(req.user!.id) }).sort({ achievedAt: -1 }).lean(),
      Academy.find().select('slug title icon').lean(),
    ]);
    const missions = await Mission.find({ _id: { $in: records.map((r) => r.mission) } }).select('title').lean();
    const missionTitle = new Map(missions.map((m) => [String(m._id), m.title]));
    const academyById = new Map(academies.map((a) => [String(a._id), a]));
    res.json({
      student: { name: user?.name ?? '' },
      records: records.map((r) => {
        const a = academyById.get(String(r.academy));
        return {
          id: String(r._id),
          skill: r.skill,
          score: r.score,
          evidence: r.evidence,
          achievedAt: r.achievedAt,
          verifyCode: r.verifyCode,
          missionTitle: missionTitle.get(String(r.mission)) ?? '',
          academy: { slug: a?.slug ?? '', title: a?.title ?? '', icon: a?.icon ?? '' },
        };
      }),
    });
  }),
);

// Public verification: lets anyone confirm a skill record is genuine.
router.get(
  '/verify/:code',
  asyncHandler(async (req, res) => {
    const code = String(req.params.code).toUpperCase().slice(0, 40);
    const record = await SkillRecord.findOne({ verifyCode: code }).lean();
    if (!record) throw new HttpError(404, 'No skill record matches this code');
    const [user, mission, academy] = await Promise.all([
      User.findById(record.student).select('name').lean(),
      Mission.findById(record.mission).select('title').lean(),
      Academy.findById(record.academy).select('title').lean(),
    ]);
    const parts = (user?.name ?? 'Student').split(' ');
    const shortName = parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0];
    res.json({
      valid: true,
      student: shortName,
      skill: record.skill,
      score: record.score,
      evidence: record.evidence,
      achievedAt: record.achievedAt,
      mission: mission?.title ?? '',
      academy: academy?.title ?? '',
      verifyCode: record.verifyCode,
    });
  }),
);

export default router;
