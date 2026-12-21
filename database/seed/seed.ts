import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database';
import { Academy } from '../models/Academy';
import { Lesson } from '../models/Lesson';
import { Mission } from '../models/Mission';
import { Progress } from '../models/Progress';
import { SkillRecord } from '../models/SkillRecord';
import { Submission } from '../models/Submission';
import { User } from '../models/User';
import { assessSubmission } from '../services/assessment.service';
import { academies, lessons, missions } from './content';

const withDemo = process.argv.includes('--demo');
const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY - Math.floor(Math.random() * 3600_000));

/* Answer builders: "good" uses the rubric, "weak" mimics common mistakes. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function buildAnswer(m: (typeof missions)[number], kind: 'good' | 'weak'): any {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rubric = m.rubric as any;
  switch (m.taskType) {
    case 'code-fix':
      return kind === 'good'
        ? { code: `function sumEvens(numbers) {\n  let total = 0;\n  for (let i = 0; i < numbers.length; i++) {\n    if (numbers[i] % 2 === 0) {\n      total = total + numbers[i];\n    }\n  }\n  return total;\n}` }
        : { code: (m.config as { starterCode: string }).starterCode };
    case 'spreadsheet':
      return kind === 'good'
        ? { inputs: { B6: '=SUM(B2:B5)', B8: '=B7-B6', B9: '=AVERAGE(B2:B5)' } }
        : { inputs: { B6: '70000', B8: '', B9: '=B6/4' } };
    case 'fact-check': {
      const claims: Record<string, { verdict: string; source: string }> = {};
      for (const [id, spec] of Object.entries<{ verdict: string; source: string }>(rubric.claims)) {
        claims[id] = { verdict: spec.verdict, source: spec.source };
      }
      if (kind === 'weak') {
        claims.c3 = { verdict: 'supported', source: 's2' };
        claims.c4 = { verdict: 'supported', source: 's3' };
        claims.c5 = { verdict: 'supported', source: 's1' };
      }
      return { claims };
    }
    default:
      return kind === 'good'
        ? { verdict: 'phishing', flagged: rubric.suspicious, action: 'report' }
        : { verdict: 'phishing', flagged: ['from', 'footer'], action: 'ignore' };
  }
}

async function seedContent() {
  const academyIds = new Map<string, mongoose.Types.ObjectId>();
  for (const a of academies) {
    const doc = await Academy.findOneAndUpdate({ slug: a.slug }, { $set: a }, { upsert: true, new: true, setDefaultsOnInsert: true });
    academyIds.set(a.slug, doc!._id);
  }
  const lessonIds = new Map<string, mongoose.Types.ObjectId>();
  for (const l of lessons) {
    const { academy, ...rest } = l;
    const doc = await Lesson.findOneAndUpdate(
      { slug: l.slug },
      { $set: { ...rest, academy: academyIds.get(academy) } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    lessonIds.set(l.slug, doc!._id);
  }
  const missionDocs = new Map<string, mongoose.Types.ObjectId>();
  for (const m of missions) {
    const { academy, lesson, ...rest } = m;
    const doc = await Mission.findOneAndUpdate(
      { slug: m.slug },
      { $set: { ...rest, academy: academyIds.get(academy), lesson: lessonIds.get(lesson) } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    missionDocs.set(m.slug, doc!._id);
  }
  console.log(`[seed] content: ${academies.length} academies, ${lessons.length} lessons, ${missions.length} missions`);
  return { academyIds, lessonIds, missionDocs };
}

async function ensureUser(name: string, email: string, password: string, role: 'student' | 'teacher' | 'admin') {
  const existing = await User.findOne({ email });
  if (existing) return { user: existing, created: false };
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role });
  return { user, created: true };
}

async function seedDemoClass(
  academyIds: Map<string, mongoose.Types.ObjectId>,
  lessonIds: Map<string, mongoose.Types.ObjectId>,
  missionDocs: Map<string, mongoose.Types.ObjectId>,
) {
  const plan: { name: string; email: string; steps: [string, 'good' | 'weak', number][]; lessonsDone: string[] }[] = [
    { name: 'Aline Uwase', email: 'aline@demo.digiforge.africa', lessonsDone: ['code-thinking', 'code-loops-debugging', 'cyber-accounts', 'cyber-phishing'], steps: [['fix-the-broken-code', 'weak', 5], ['fix-the-broken-code', 'good', 4], ['spot-the-phishing-message', 'good', 2], ['school-budget-challenge', 'good', 1], ['fact-or-fiction', 'good', 0]] },
    { name: 'Jean Claude Niyonzima', email: 'jeanclaude@demo.digiforge.africa', lessonsDone: ['code-thinking', 'ai-basics'], steps: [['fix-the-broken-code', 'good', 3], ['school-budget-challenge', 'good', 2], ['fact-or-fiction', 'weak', 1], ['spot-the-phishing-message', 'weak', 1], ['spot-the-phishing-message', 'weak', 0]] },
    { name: 'Divine Mukamana', email: 'divine@demo.digiforge.africa', lessonsDone: ['cyber-accounts', 'cyber-phishing', 'ai-basics', 'ai-checking'], steps: [['fix-the-broken-code', 'weak', 4], ['spot-the-phishing-message', 'good', 3], ['fact-or-fiction', 'good', 2], ['fix-the-broken-code', 'weak', 0]] },
    { name: 'Eric Habimana', email: 'eric@demo.digiforge.africa', lessonsDone: ['code-thinking'], steps: [['fix-the-broken-code', 'weak', 0]] },
    { name: 'Grace Ineza', email: 'grace@demo.digiforge.africa', lessonsDone: ['prod-spreadsheets', 'prod-email-collab', 'code-thinking'], steps: [['school-budget-challenge', 'weak', 3], ['school-budget-challenge', 'good', 3], ['fix-the-broken-code', 'good', 2], ['spot-the-phishing-message', 'good', 1], ['fact-or-fiction', 'weak', 0]] },
  ];

  let createdCount = 0;
  for (const p of plan) {
    const { user, created } = await ensureUser(p.name, p.email, 'Student123!', 'student');
    if (!created) continue;
    createdCount++;
    for (const slug of p.lessonsDone) {
      await Progress.create({ student: user._id, lesson: lessonIds.get(slug), completedAt: daysAgo(3) });
    }
    const attempts = new Map<string, number>();
    for (const [slug, kind, ago] of p.steps) {
      const content = missions.find((m) => m.slug === slug)!;
      const result = assessSubmission(content.taskType, content.config, content.rubric, buildAnswer(content, kind), content.passScore);
      const missionId = missionDocs.get(slug)!;
      const attempt = (attempts.get(slug) ?? 0) + 1;
      attempts.set(slug, attempt);
      const at = daysAgo(ago);
      await Submission.create({
        student: user._id,
        mission: missionId,
        answer: buildAnswer(content, kind),
        score: result.score,
        passed: result.passed,
        attempt,
        feedback: result.feedback,
        createdAt: at,
        updatedAt: at,
      });
      if (result.passed) {
        const exists = await SkillRecord.findOne({ student: user._id, mission: missionId });
        if (!exists) {
          await SkillRecord.create({
            student: user._id,
            mission: missionId,
            academy: academyIds.get(content.academy),
            skill: content.skill,
            score: result.score,
            evidence: result.evidence,
            verifyCode: `DF-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
            achievedAt: at,
          });
        }
      }
    }
  }
  console.log(
    createdCount
      ? `[seed] demo class created: ${createdCount} students (password: Student123!)`
      : '[seed] demo class already exists, nothing to add',
  );
}

async function main() {
  await connectDatabase();
  const { academyIds, lessonIds, missionDocs } = await seedContent();
  await ensureUser('Demo Student', 'student@digiforge.africa', 'Student123!', 'student');
  await ensureUser('Demo Teacher', 'teacher@digiforge.africa', 'Teacher123!', 'teacher');
  console.log('[seed] accounts: student@digiforge.africa / Student123!   teacher@digiforge.africa / Teacher123!');
  if (withDemo) await seedDemoClass(academyIds, lessonIds, missionDocs);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('[seed] failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
