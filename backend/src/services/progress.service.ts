import { Academy } from '../models/Academy';
import { Lesson } from '../models/Lesson';
import { Mission } from '../models/Mission';
import { Progress } from '../models/Progress';
import { SkillRecord } from '../models/SkillRecord';
import { Submission } from '../models/Submission';
import { oid } from '../utils/http';

export interface MissionStats {
  best: number;
  passed: boolean;
  attempts: number;
}

/** Best score, pass state and attempt count per mission for one student. */
export async function missionStatsForStudent(studentId: string, missionIds?: string[]) {
  const match: Record<string, unknown> = { student: oid(studentId) };
  if (missionIds) match.mission = { $in: missionIds.map(oid) };
  const rows = await Submission.aggregate([
    { $match: match },
    { $group: { _id: '$mission', best: { $max: '$score' }, passed: { $max: '$passed' }, attempts: { $sum: 1 } } },
  ]);
  const map = new Map<string, MissionStats>();
  for (const r of rows) map.set(String(r._id), { best: r.best, passed: !!r.passed, attempts: r.attempts });
  return map;
}

export const emptyStats: MissionStats = { best: 0, passed: false, attempts: 0 };

/** Calendar day in Rwanda time (UTC+2). */
const kigaliDay = (d: Date) => new Date(d.getTime() + 2 * 3600 * 1000).toISOString().slice(0, 10);

function dayMinus(day: string, n: number) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

export function computeStreak(days: Set<string>, now = new Date()): number {
  const today = kigaliDay(now);
  let cursor: string | null = days.has(today) ? today : days.has(dayMinus(today, 1)) ? dayMinus(today, 1) : null;
  let streak = 0;
  while (cursor && days.has(cursor)) {
    streak++;
    cursor = dayMinus(cursor, 1);
  }
  return streak;
}

export async function getStudentProgress(studentId: string) {
  const sid = oid(studentId);
  const [academies, lessons, missions, submissions, progress, skillCount] = await Promise.all([
    Academy.find().sort({ order: 1 }).lean(),
    Lesson.find().select('academy').lean(),
    Mission.find().select('academy title order').sort({ order: 1 }).lean(),
    Submission.find({ student: sid }).select('mission score passed createdAt').sort({ createdAt: -1 }).lean(),
    Progress.find({ student: sid }).select('lesson completedAt').lean(),
    SkillRecord.countDocuments({ student: sid }),
  ]);

  const best = new Map<string, { score: number; passed: boolean }>();
  for (const s of submissions) {
    const key = String(s.mission);
    const prev = best.get(key);
    best.set(key, { score: Math.max(prev?.score ?? 0, s.score), passed: (prev?.passed ?? false) || s.passed });
  }

  const doneLessons = new Set(progress.map((p) => String(p.lesson)));
  const passedMissions = new Set([...best.entries()].filter(([, v]) => v.passed).map(([k]) => k));

  const days = new Set<string>();
  submissions.forEach((s) => days.add(kigaliDay(s.createdAt as Date)));
  progress.forEach((p) => days.add(kigaliDay(p.completedAt as Date)));

  const total = lessons.length + missions.length;
  const done = doneLessons.size + passedMissions.size;

  const academyById = new Map(academies.map((a) => [String(a._id), a]));
  const missionTitle = new Map(missions.map((m) => [String(m._id), m.title]));

  const lessonTotals = new Map<string, number>();
  const lessonDones = new Map<string, number>();
  for (const l of lessons) {
    const aid = String(l.academy);
    lessonTotals.set(aid, (lessonTotals.get(aid) ?? 0) + 1);
    if (doneLessons.has(String(l._id))) lessonDones.set(aid, (lessonDones.get(aid) ?? 0) + 1);
  }

  const missionTotals = new Map<string, number>();
  const missionPasseds = new Map<string, number>();
  for (const m of missions) {
    const aid = String(m.academy);
    missionTotals.set(aid, (missionTotals.get(aid) ?? 0) + 1);
    if (passedMissions.has(String(m._id))) missionPasseds.set(aid, (missionPasseds.get(aid) ?? 0) + 1);
  }

  const academyRows = academies.map((a) => {
    const id = String(a._id);
    const lessonsTotal = lessonTotals.get(id) ?? 0;
    const lessonsDone = lessonDones.get(id) ?? 0;
    const missionsTotal = missionTotals.get(id) ?? 0;
    const missionsPassed = missionPasseds.get(id) ?? 0;
    const t = lessonsTotal + missionsTotal;
    return {
      slug: a.slug,
      title: a.title,
      icon: a.icon,
      tagline: a.tagline,
      lessonsTotal,
      lessonsDone,
      missionsTotal,
      missionsPassed,
      percent: t ? Math.round(((lessonsDone + missionsPassed) / t) * 100) : 0,
    };
  });

  // Skill gaps: attempted but not yet passed, closest to passing first.
  const gaps = [...best.entries()]
    .filter(([, v]) => !v.passed)
    .sort((a, b) => b[1].score - a[1].score)
    .map(([id, v]) => ({ missionId: id, title: missionTitle.get(id) ?? 'Mission', bestScore: v.score }));

  let recommended: { missionId: string; title: string; academySlug: string; reason: string } | null = null;
  if (gaps.length) {
    const g = gaps[0];
    const m = missions.find((x) => String(x._id) === g.missionId);
    recommended = {
      missionId: g.missionId,
      title: g.title,
      academySlug: academyById.get(String(m?.academy))?.slug ?? '',
      reason: `You scored ${g.bestScore}% so far. Review the feedback and try again.`,
    };
  } else {
    const next = [...missions]
      .sort((a, b) => {
        const oa = academyById.get(String(a.academy))?.order ?? 0;
        const ob = academyById.get(String(b.academy))?.order ?? 0;
        return oa - ob || (a.order ?? 0) - (b.order ?? 0);
      })
      .find((m) => !passedMissions.has(String(m._id)));
    if (next) {
      recommended = {
        missionId: String(next._id),
        title: next.title,
        academySlug: academyById.get(String(next.academy))?.slug ?? '',
        reason: 'Your next mission to earn a new skill.',
      };
    }
  }

  return {
    stats: {
      missionsCompleted: passedMissions.size,
      skillsEarned: skillCount,
      streakDays: computeStreak(days),
      progressPercent: total ? Math.round((done / total) * 100) : 0,
      lessonsCompleted: doneLessons.size,
    },
    academies: academyRows,
    recommended,
    gaps,
    recent: submissions.slice(0, 5).map((s) => ({
      missionId: String(s.mission),
      title: missionTitle.get(String(s.mission)) ?? 'Mission',
      score: s.score,
      passed: s.passed,
      at: s.createdAt,
    })),
  };
}

