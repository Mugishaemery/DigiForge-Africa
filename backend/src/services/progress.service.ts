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

const PATHWAYS = [
  {
    id: 'foundations',
    title: 'Digital Foundations Track',
    goal: 'Master essential office tools, online safety, and professional communication.',
    academySlugs: ['productivity', 'cyber', 'comms'],
  },
  {
    id: 'builder',
    title: 'Software & Web Builder Track',
    goal: 'Build algorithms, validate web forms, and ship code safely with Git.',
    academySlugs: ['code', 'web', 'cloud'],
  },
  {
    id: 'innovator',
    title: 'Data, AI & Digital Venture Track',
    goal: 'Analyse datasets, evaluate AI responsibly, design accessible interfaces, and model startups.',
    academySlugs: ['data', 'ai', 'design', 'business'],
  },
];

export async function getStudentProgress(studentId: string) {
  const sid = oid(studentId);
  const [academies, lessons, missions, submissions, progress, skillCount] = await Promise.all([
    Academy.find().select('slug title tagline level order').sort({ order: 1 }).lean(),
    Lesson.find().select('academy title').lean(),
    Mission.find().select('academy lesson title skill order').sort({ order: 1 }).lean(),
    Submission.find({ student: sid }).select('mission score passed feedback createdAt').sort({ createdAt: -1 }).lean(),
    Progress.find({ student: sid }).select('lesson completedAt').lean(),
    SkillRecord.countDocuments({ student: sid }),
  ]);

  const best = new Map<string, { score: number; passed: boolean }>();
  const latestMissed = new Map<string, string[]>();
  for (const s of submissions) {
    const key = String(s.mission);
    const prev = best.get(key);
    best.set(key, { score: Math.max(prev?.score ?? 0, s.score), passed: (prev?.passed ?? false) || s.passed });
    if (!latestMissed.has(key) && Array.isArray(s.feedback)) {
      const missed = s.feedback
        .filter((f: { correct?: boolean | null }) => !f.correct)
        .map((f: { label?: string | null }) => f.label ?? '')
        .filter(Boolean);
      latestMissed.set(key, missed);
    }
  }

  const doneLessons = new Set(progress.map((p) => String(p.lesson)));
  const passedMissions = new Set([...best.entries()].filter(([, v]) => v.passed).map(([k]) => k));

  const days = new Set<string>();
  submissions.forEach((s) => days.add(kigaliDay(s.createdAt as Date)));
  progress.forEach((p) => days.add(kigaliDay(p.completedAt as Date)));

  const total = lessons.length + missions.length;
  const done = doneLessons.size + passedMissions.size;

  const academyById = new Map(academies.map((a) => [String(a._id), a]));
  const missionById = new Map(missions.map((m) => [String(m._id), m]));
  const lessonById = new Map(lessons.map((l) => [String(l._id), l]));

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
      tagline: a.tagline,
      level: a.level,
      lessonsTotal,
      lessonsDone,
      missionsTotal,
      missionsPassed,
      percent: t ? Math.round(((lessonsDone + missionsPassed) / t) * 100) : 0,
    };
  });

  const academyBySlug = new Map(academyRows.map((a) => [a.slug, a]));
  const pathways = PATHWAYS.map((p) => {
    const items = p.academySlugs.map((slug) => academyBySlug.get(slug)).filter(Boolean);
    const totalItems = items.reduce((acc, a) => acc + a!.lessonsTotal + a!.missionsTotal, 0);
    const doneItems = items.reduce((acc, a) => acc + a!.lessonsDone + a!.missionsPassed, 0);
    const nextAcademy = items.find((a) => a!.percent < 100) ?? items[0];
    return {
      id: p.id,
      title: p.title,
      goal: p.goal,
      percent: totalItems ? Math.round((doneItems / totalItems) * 100) : 0,
      academies: items.map((a) => ({ slug: a!.slug, title: a!.title, percent: a!.percent })),
      nextSlug: nextAcademy?.slug ?? 'code',
    };
  });

  // Granular skills gaps with specific missed rubric concepts and remedial lesson links
  const gaps = [...best.entries()]
    .filter(([, v]) => !v.passed)
    .sort((a, b) => b[1].score - a[1].score)
    .map(([id, v]) => {
      const m = missionById.get(id);
      const remedialLesson = m?.lesson ? lessonById.get(String(m.lesson)) : null;
      return {
        missionId: id,
        title: m?.title ?? 'Mission',
        skill: m?.skill ?? 'Digital Skill',
        bestScore: v.score,
        weakConcepts: (latestMissed.get(id) ?? []).slice(0, 2),
        lessonId: remedialLesson ? String(remedialLesson._id) : null,
        lessonTitle: remedialLesson?.title ?? null,
      };
    });

  let recommended: { missionId: string; title: string; academySlug: string; reason: string } | null = null;
  if (gaps.length) {
    const g = gaps[0];
    const m = missionById.get(g.missionId);
    const focus = g.weakConcepts[0] ? ` Focus on: ${g.weakConcepts[0]}.` : '';
    recommended = {
      missionId: g.missionId,
      title: g.title,
      academySlug: academyById.get(String(m?.academy))?.slug ?? '',
      reason: `You scored ${g.bestScore}% so far.${focus} Review the feedback and try again.`,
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
    pathways,
    recommended,
    gaps,
    recent: submissions.slice(0, 5).map((s) => ({
      missionId: String(s.mission),
      title: missionById.get(String(s.mission))?.title ?? 'Mission',
      score: s.score,
      passed: s.passed,
      at: s.createdAt,
    })),
  };
}
