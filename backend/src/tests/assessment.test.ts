/* Run with: npm test  (no database needed) */
import assert from 'node:assert/strict';
import { assessSubmission } from '../services/assessment.service';
import { computeStreak } from '../services/progress.service';
import { evaluateInput } from '../services/formula.service';
import { missions } from '../seed/content';

const get = (slug: string) => missions.find((m) => m.slug === slug)!;
const run = (slug: string, answer: unknown) => {
  const m = get(slug);
  return assessSubmission(m.taskType, m.config, m.rubric, answer, m.passScore);
};

let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  ok  ${name}`);
  } catch (e) {
    console.error(`FAIL  ${name}\n`, e);
    process.exitCode = 1;
  }
}

/* Formula evaluator */
const ctx = { fixed: { B2: 10, B3: 20, B4: 30, A1: 'Item' } as Record<string, string | number>, inputs: {} as Record<string, string> };
test('formula: arithmetic and precedence', () => assert.equal(evaluateInput('=2+3*4', ctx), 14));
test('formula: brackets and unary minus', () => assert.equal(evaluateInput('=-(2+3)*2', ctx), -10));
test('formula: SUM range', () => assert.equal(evaluateInput('=SUM(B2:B4)', ctx), 60));
test('formula: AVERAGE/MIN/MAX', () => {
  assert.equal(evaluateInput('=AVERAGE(B2:B4)', ctx), 20);
  assert.equal(evaluateInput('=MIN(B2:B4)+MAX(B2:B4)', ctx), 40);
});
test('formula: nested function and lowercase', () => assert.equal(evaluateInput('=sum(b2:b3, 5) / 2', ctx), 17.5));
test('formula: text cell reference errors', () => assert.throws(() => evaluateInput('=A1+1', ctx), /text/));
test('formula: division by zero errors', () => assert.throws(() => evaluateInput('=1/0', ctx), /zero/));
test('formula: rejects code injection', () => {
  assert.throws(() => evaluateInput('=process.exit()', ctx));
  assert.throws(() => evaluateInput('=1;2', ctx));
});
test('formula: circular reference detected', () => {
  const c = { fixed: {}, inputs: { B1: '=B2', B2: '=B1' } };
  assert.throws(() => evaluateInput('=B1', c, ['X']), /Circular/);
});
test('formula: plain numbers with commas', () => assert.equal(evaluateInput('70,000', ctx), 70000));

/* Code fix mission */
const fixed = `function sumEvens(numbers) {
  let total = 0;
  for (let i = 0; i < numbers.length; i++) {
    if (numbers[i] % 2 === 0) { total += numbers[i]; }
  }
  return total;
}`;
test('code-fix: correct solution scores 100', () => {
  const r = run('fix-the-broken-code', { code: fixed });
  assert.equal(r.score, 100);
  assert.equal(r.passed, true);
});
test('code-fix: starter (buggy) code fails', () => {
  const r = run('fix-the-broken-code', { code: (get('fix-the-broken-code').config as { starterCode: string }).starterCode });
  assert.equal(r.passed, false);
  assert.ok(r.score < 70);
});
test('code-fix: reduce-based solution also passes', () => {
  const r = run('fix-the-broken-code', { code: 'const sumEvens = (n) => n.filter(x => x % 2 === 0).reduce((a, b) => a + b, 0);' });
  assert.equal(r.score, 100);
});
test('code-fix: infinite loop is stopped', () => {
  const r = run('fix-the-broken-code', { code: 'function sumEvens(n){ while(true){} }' });
  assert.equal(r.passed, false);
  assert.match(r.feedback[0].message, /too long/);
});
test('code-fix: syntax error handled', () => {
  const r = run('fix-the-broken-code', { code: 'function sumEvens(n) {' });
  assert.equal(r.score, 0);
  assert.match(r.feedback[0].message, /could not run/);
});
test('code-fix: wrong function name gives per-test errors', () => {
  const r = run('fix-the-broken-code', { code: 'function other(n){ return 0; }' });
  assert.equal(r.passed, false);
  assert.ok(r.feedback.every((f) => /not defined/.test(f.message) || f.correct));
});
test('code-fix: student code cannot reach host process', () => {
  const r = run('fix-the-broken-code', { code: 'function sumEvens(n){ return typeof process === "undefined" ? 0 : 999; }' });
  assert.equal(r.score < 100, true);
  assert.equal(r.feedback.find((f) => f.id === 't2')?.correct, true); // [] -> 0 means process was undefined
});

/* Spreadsheet mission */
test('spreadsheet: formulas score 100', () => {
  const r = run('school-budget-challenge', { inputs: { B6: '=SUM(B2:B5)', B8: '=B7-B6', B9: '=AVERAGE(B2:B5)' } });
  assert.equal(r.score, 100);
  assert.equal(r.passed, true);
});
test('spreadsheet: hard-coded numbers get partial credit', () => {
  const r = run('school-budget-challenge', { inputs: { B6: '70000', B8: '30000', B9: '17500' } });
  assert.equal(r.score, 50);
  assert.equal(r.passed, false);
});
test('spreadsheet: wrong average detected', () => {
  const r = run('school-budget-challenge', { inputs: { B6: '=SUM(B2:B5)', B8: '=B7-B6', B9: '=AVERAGE(B2:B7)' } });
  assert.equal(r.feedback.find((f) => f.id === 'B9')?.correct, false);
});
test('spreadsheet: empty and non-editable cells ignored', () => {
  const r = run('school-budget-challenge', { inputs: { B7: '1', B6: '=SUM(B2:B5)' } });
  assert.ok(r.score > 0 && r.score < 70);
});

/* Fact check mission */
const goodClaims = {
  c1: { verdict: 'supported', source: 's1' },
  c2: { verdict: 'contradicted', source: 's1' },
  c3: { verdict: 'contradicted', source: 's2' },
  c4: { verdict: 'contradicted', source: 's3' },
  c5: { verdict: 'unsupported', source: 'none' },
};
test('fact-check: perfect answer is 100', () => assert.equal(run('fact-or-fiction', { claims: goodClaims }).score, 100));
test('fact-check: verdict-only credit is 60%', () => {
  const claims = Object.fromEntries(Object.entries(goodClaims).map(([k, v]) => [k, { verdict: v.verdict, source: 'none' }]));
  const r = run('fact-or-fiction', { claims: { ...claims, c5: goodClaims.c5 } });
  assert.equal(r.score, 68); // 4 claims * 12 + 1 claim * 20
});
test('fact-check: empty answer is 0', () => assert.equal(run('fact-or-fiction', { claims: {} }).score, 0));

/* Phishing mission */
test('phishing: perfect answer is 100', () => {
  const r = run('spot-the-phishing-message', { verdict: 'phishing', flagged: ['from', 'subject', 'greeting', 'link', 'ask'], action: 'report' });
  assert.equal(r.score, 100);
});
test('phishing: false alarms reduce score', () => {
  const r = run('spot-the-phishing-message', { verdict: 'phishing', flagged: ['from', 'subject', 'greeting', 'link', 'ask', 'footer', 'date'], action: 'report' });
  assert.equal(r.score, 80); // 30 + (5-2)/5*50 + 20
  assert.equal(r.passed, true);
});
test('phishing: clicking the link fails', () => {
  const r = run('spot-the-phishing-message', { verdict: 'legitimate', flagged: [], action: 'click' });
  assert.equal(r.score, 0);
  assert.equal(r.passed, false);
});
test('invalid answer shape is rejected with 400', () => {
  assert.throws(() => run('spot-the-phishing-message', { nonsense: true }), (e: { status?: number }) => e.status === 400);
});

/* Streak */
test('streak counts consecutive days ending today or yesterday', () => {
  const now = new Date('2026-12-20T10:00:00Z');
  assert.equal(computeStreak(new Set(['2026-12-20', '2026-12-19', '2026-12-18', '2026-12-16']), now), 3);
  assert.equal(computeStreak(new Set(['2026-12-19', '2026-12-18']), now), 2);
  assert.equal(computeStreak(new Set(['2026-12-10']), now), 0);
});

console.log(`\n${passed} checks passed${process.exitCode ? ' (with failures above)' : ''}`);
