/**
 * End-to-end smoke test against a RUNNING API with a seeded database.
 *   terminal 1: npm run dev          terminal 2: npm run smoke
 */
import assert from 'node:assert/strict';

const BASE = process.env.API_URL ?? 'http://localhost:5000/api';

async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: any = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

let n = 0;
async function step(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    n++;
    console.log(`  ok  ${name}`);
  } catch (e) {
    console.error(`FAIL  ${name}\n`, e);
    process.exit(1);
  }
}

async function main() {
  const email = `smoke${Date.now()}@test.africa`;
  let token = '';
  let missionIds: Record<string, string> = {};

  await step('health', async () => assert.equal((await call('GET', '/health')).status, 200));
  await step('academies are public', async () => {
    const r = await call('GET', '/academies');
    assert.equal(r.data.academies.length, 4);
  });
  await step('register student', async () => {
    const r = await call('POST', '/auth/register', { name: 'Smoke Test', email, password: 'Password123', preferredLanguage: 'rw' });
    assert.equal(r.status, 201);
    token = r.data.token;
    assert.equal(r.data.user.role, 'student');
    assert.equal(r.data.user.passwordHash, undefined);
  });
  await step('duplicate email rejected', async () => {
    assert.equal((await call('POST', '/auth/register', { name: 'Smoke Test', email, password: 'Password123' })).status, 409);
  });
  await step('teacher registration needs invite code', async () => {
    const r = await call('POST', '/auth/register', { name: 'Fake Teacher', email: `t${email}`, password: 'Password123', role: 'teacher' });
    assert.equal(r.status, 403);
  });
  await step('weak password rejected', async () => assert.equal((await call('POST', '/auth/register', { name: 'A B', email: `w${email}`, password: '123' })).status, 400));
  await step('login + wrong password', async () => {
    assert.equal((await call('POST', '/auth/login', { email, password: 'Password123' })).status, 200);
    assert.equal((await call('POST', '/auth/login', { email, password: 'wrong-password' })).status, 401);
  });
  await step('unauthorised access blocked', async () => {
    assert.equal((await call('GET', '/progress/me')).status, 401);
    assert.equal((await call('GET', '/missions')).status, 401);
    assert.equal((await call('GET', '/teacher/students', undefined, token)).status, 403);
  });
  await step('list missions (no rubric leaked)', async () => {
    const r = await call('GET', '/missions', undefined, token);
    assert.equal(r.data.missions.length, 4);
    missionIds = Object.fromEntries(r.data.missions.map((m: { id: string; taskType: string }) => [m.taskType, m.id]));
    assert.equal(JSON.stringify(r.data).includes('rubric'), false);
  });
  await step('mission detail hides answers', async () => {
    const r = await call('GET', `/missions/${missionIds['phishing']}`, undefined, token);
    assert.equal(r.status, 200);
    const text = JSON.stringify(r.data);
    assert.equal(text.includes('rubric'), false);
    assert.equal(text.includes('distractorNotes'), false);
    assert.equal(text.includes('explanations'), false);
    assert.equal(text.includes('"suspicious"'), false);
  });
  await step('academy + lesson endpoints', async () => {
    const a = await call('GET', '/academies/cyber', undefined, token);
    assert.equal(a.data.lessons.length, 2);
    const lessonId = a.data.lessons[1].id;
    const l = await call('GET', `/lessons/${lessonId}`, undefined, token);
    assert.equal(l.status, 200);
    assert.equal(l.data.missions.length, 1);
    assert.equal((await call('POST', `/lessons/${lessonId}/complete`, undefined, token)).status, 200);
    assert.equal((await call('POST', `/lessons/${lessonId}/complete`, undefined, token)).status, 200); // idempotent
  });
  await step('failing submission gives feedback, no skill', async () => {
    const r = await call('POST', `/missions/${missionIds['phishing']}/submit`, { answer: { verdict: 'legitimate', flagged: ['footer'], action: 'click' } }, token);
    assert.equal(r.status, 200);
    assert.equal(r.data.passed, false);
    assert.equal(r.data.skill, null);
    assert.equal(r.data.attempt, 1);
  });
  await step('AI coach (rule-based or AI) gives a hint', async () => {
    const r = await call('POST', '/ai/coach', { message: 'Why was I wrong?', missionId: missionIds['phishing'], hintLevel: 1, language: 'en' }, token);
    assert.equal(r.status, 200);
    assert.ok(r.data.reply.length > 10);
    assert.ok(['ai', 'rule-based'].includes(r.data.source));
  });
  await step('passing submission earns a skill record', async () => {
    const r = await call('POST', `/missions/${missionIds['phishing']}/submit`, { answer: { verdict: 'phishing', flagged: ['from', 'subject', 'greeting', 'link', 'ask'], action: 'report' } }, token);
    assert.equal(r.data.passed, true);
    assert.equal(r.data.score, 100);
    assert.equal(r.data.attempt, 2);
    assert.ok(r.data.skill.verifyCode.startsWith('DF-'));
    const again = await call('POST', `/missions/${missionIds['phishing']}/submit`, { answer: { verdict: 'phishing', flagged: ['from', 'subject', 'greeting', 'link', 'ask'], action: 'report' } }, token);
    assert.equal(again.data.skill.isNew, false); // no duplicate skill
  });
  await step('code mission runs student code', async () => {
    const r = await call('POST', `/missions/${missionIds['code-fix']}/submit`, { answer: { code: 'function sumEvens(a){ return a.filter(x=>x%2===0).reduce((s,x)=>s+x,0); }' } }, token);
    assert.equal(r.data.score, 100);
  });
  await step('malformed answer returns 400', async () => {
    assert.equal((await call('POST', `/missions/${missionIds['spreadsheet']}/submit`, { answer: 'nope' }, token)).status, 400);
    assert.equal((await call('POST', '/missions/not-an-id/submit', { answer: {} }, token)).status, 400);
  });
  await step('progress persists and is correct', async () => {
    const r = await call('GET', '/progress/me', undefined, token);
    assert.equal(r.data.stats.missionsCompleted, 2);
    assert.equal(r.data.stats.skillsEarned, 2);
    assert.equal(r.data.stats.streakDays, 1);
    assert.ok(r.data.stats.progressPercent > 0);
    assert.equal(r.data.academies.length, 4);
    assert.ok(r.data.recommended);
  });
  await step('skills passport + public verification', async () => {
    const r = await call('GET', '/passport/me', undefined, token);
    assert.equal(r.data.records.length, 2);
    const code = r.data.records[0].verifyCode;
    const v = await call('GET', `/passport/verify/${code}`);
    assert.equal(v.data.valid, true);
    assert.equal((await call('GET', '/passport/verify/DF-NOPE')).status, 404);
  });
  await step('teacher dashboard (seeded teacher)', async () => {
    const login = await call('POST', '/auth/login', { email: 'teacher@digiforge.africa', password: 'Teacher123!' });
    const t = login.data.token;
    const s = await call('GET', '/teacher/students', undefined, t);
    assert.equal(s.status, 200);
    assert.ok(s.data.students.length >= 1);
    const m = await call('GET', '/teacher/missions', undefined, t);
    assert.equal(m.data.missions.length, 4);
  });

  console.log(`\n${n} API checks passed`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
