import vm from 'node:vm';
import { z } from 'zod';
import { HttpError } from '../utils/http';
import { evaluateInput, Ctx } from './formula.service';

/**
 * Deterministic assessment. The AI coach NEVER decides whether a mission is passed:
 * scores come only from the rubric checks below.
 */
export interface FeedbackItem {
  id: string;
  label: string;
  correct: boolean;
  message: string;
}
export interface AssessmentResult {
  score: number;
  passed: boolean;
  feedback: FeedbackItem[];
  evidence: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any;

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

function finish(score: number, passScore: number, feedback: FeedbackItem[], evidence: string): AssessmentResult {
  const s = clamp(score);
  return { score: s, passed: s >= passScore, feedback, evidence };
}

function parse<S extends z.ZodTypeAny>(schema: S, value: unknown): z.infer<S> {
  const r = schema.safeParse(value);
  if (!r.success) {
    const msg = r.error.issues.map((i) => `${i.path.join('.') || 'answer'} ${i.message}`).join('; ');
    throw new HttpError(400, `Invalid answer format: ${msg}`);
  }
  return r.data;
}

export function assessSubmission(
  taskType: string,
  config: Json,
  rubric: Json,
  answer: unknown,
  passScore = 70,
): AssessmentResult {
  if (!rubric) throw new HttpError(500, 'Mission rubric is missing');
  switch (taskType) {
    case 'phishing':
      return assessPhishing(config, rubric, answer, passScore);
    case 'code-fix':
      return assessCodeFix(rubric, answer, passScore);
    case 'spreadsheet':
      return assessSpreadsheet(config, rubric, answer, passScore);
    case 'fact-check':
      return assessFactCheck(config, rubric, answer, passScore);
    default:
      throw new HttpError(500, `Unknown task type: ${taskType}`);
  }
}

/* ------------------------------ Phishing ------------------------------ */

const phishingAnswer = z.object({
  verdict: z.enum(['phishing', 'legitimate']),
  flagged: z.array(z.string().max(40)).max(30),
  action: z.string().max(40),
});

function assessPhishing(config: Json, rubric: Json, raw: unknown, passScore: number): AssessmentResult {
  const a = parse(phishingAnswer, raw);
  const labelOf = (id: string) => config.elements.find((e: Json) => e.id === id)?.label ?? id;
  const feedback: FeedbackItem[] = [];

  const verdictOk = a.verdict === rubric.verdict;
  feedback.push({
    id: 'verdict',
    label: 'Your verdict',
    correct: verdictOk,
    message: verdictOk
      ? 'Correct. This message is a phishing attempt.'
      : 'This message is phishing: it creates panic and asks for secrets.',
  });

  const flagged = new Set(a.flagged);
  const suspicious: string[] = rubric.suspicious;
  let hits = 0;
  let falseAlarms = 0;

  for (const id of suspicious) {
    const hit = flagged.has(id);
    if (hit) hits++;
    feedback.push({
      id: `flag-${id}`,
      label: labelOf(id),
      correct: hit,
      message: hit ? `Good catch. ${rubric.explanations[id]}` : `You missed this red flag. ${rubric.explanations[id]}`,
    });
  }
  for (const id of flagged) {
    if (!suspicious.includes(id)) {
      falseAlarms++;
      feedback.push({
        id: `flag-${id}`,
        label: labelOf(id),
        correct: false,
        message: `Not a red flag. ${rubric.distractorNotes?.[id] ?? 'This part is normal.'}`,
      });
    }
  }

  const actionOk = a.action === rubric.action;
  feedback.push({
    id: 'action',
    label: 'Your response',
    correct: actionOk,
    message: actionOk
      ? 'Right call: do not click, do not reply, and report it.'
      : 'Safer choice: do not click or reply. Report the message and delete it.',
  });

  const flagScore = (Math.max(0, hits - falseAlarms) / suspicious.length) * 50;
  const score = (verdictOk ? 30 : 0) + flagScore + (actionOk ? 20 : 0);
  const evidence = `Spotted ${hits} of ${suspicious.length} phishing red flags (${falseAlarms} false alarms) and ${
    actionOk ? 'chose the safe response' : 'did not choose the safest response'
  }.`;
  return finish(score, passScore, feedback, evidence);
}

/* ------------------------------ Code fix ------------------------------ */

const codeAnswer = z.object({ code: z.string().min(1).max(6000) });

interface CodeTest {
  id: string;
  label: string;
  call: string;
  expected: unknown;
}

export function runJavaScriptTests(
  code: string,
  tests: CodeTest[],
): { fatal?: string; results: { id: string; ok: boolean; actual?: string; error?: string }[] } {
  const harness = `
;(function () {
  var out = [];
  var tests = ${JSON.stringify(tests.map((t) => ({ id: t.id, call: t.call, expected: t.expected })))};
  for (var i = 0; i < tests.length; i++) {
    var t = tests[i];
    try {
      var v = eval(t.call);
      out.push({ id: t.id, ok: JSON.stringify(v) === JSON.stringify(t.expected), actual: String(JSON.stringify(v)) });
    } catch (e) {
      out.push({ id: t.id, ok: false, error: String(e && e.message ? e.message : e) });
    }
  }
  return JSON.stringify(out);
})()`;
  try {
    // Fresh context with no host objects. Hard 1s timeout stops infinite loops.
    // NOTE: node:vm is not a hardened sandbox. For production, run student code in
    // an isolated container/worker with resource limits (see README).
    const output = vm.runInNewContext(`${code}\n${harness}`, {}, { timeout: 1000 });
    return { results: JSON.parse(String(output)) };
  } catch (err) {
    const msg = String((err as Error)?.message ?? err);
    if (/timed out/i.test(msg)) {
      return { fatal: 'Your code took too long to run. Check for a loop that never ends.', results: [] };
    }
    return { fatal: `Your code could not run: ${msg}`, results: [] };
  }
}

function assessCodeFix(rubric: Json, raw: unknown, passScore: number): AssessmentResult {
  const a = parse(codeAnswer, raw);
  const tests: CodeTest[] = rubric.tests;
  const run = runJavaScriptTests(a.code, tests);

  if (run.fatal) {
    return finish(
      0,
      passScore,
      [{ id: 'run', label: 'Running your code', correct: false, message: run.fatal }],
      `Code did not run: ${run.fatal}`,
    );
  }

  const feedback: FeedbackItem[] = tests.map((t) => {
    const r = run.results.find((x) => x.id === t.id);
    const ok = !!r?.ok;
    let message = 'Passed.';
    if (!ok) {
      message = r?.error ? `Error: ${r.error}` : `Your function returned ${r?.actual ?? 'nothing'}.`;
    }
    return { id: t.id, label: t.label, correct: ok, message };
  });
  const passedCount = feedback.filter((f) => f.correct).length;
  const evidence = `Fixed the function so that ${passedCount} of ${tests.length} automated tests pass for ${rubric.functionName}().`;
  return finish((passedCount / tests.length) * 100, passScore, feedback, evidence);
}

/* ----------------------------- Spreadsheet ---------------------------- */

const sheetAnswer = z.object({ inputs: z.record(z.string(), z.string().max(200)) });

function assessSpreadsheet(config: Json, rubric: Json, raw: unknown, passScore: number): AssessmentResult {
  const a = parse(sheetAnswer, raw);
  const editable = new Map<string, string>(config.inputs.map((i: Json) => [i.cell, i.label]));
  const inputs: Record<string, string> = {};
  for (const [cell, value] of Object.entries(a.inputs)) {
    if (editable.has(cell)) inputs[cell] = value;
  }
  const ctx: Ctx = { fixed: config.cells, inputs };

  const cells = Object.keys(rubric.answers);
  const feedback: FeedbackItem[] = [];
  let credit = 0;
  let correctCount = 0;
  let formulaCount = 0;

  for (const cell of cells) {
    const spec = rubric.answers[cell];
    const label = `${editable.get(cell) ?? cell} (${cell})`;
    const input = (inputs[cell] ?? '').trim();
    if (!input) {
      feedback.push({ id: cell, label, correct: false, message: 'This cell is empty.' });
      continue;
    }
    let value: number;
    try {
      value = evaluateInput(input, ctx, [cell]);
    } catch (err) {
      feedback.push({ id: cell, label, correct: false, message: `Formula problem: ${(err as Error).message}.` });
      continue;
    }
    const isFormula = input.startsWith('=');
    const right = Math.abs(value - spec.value) <= (spec.tolerance ?? 0.01);
    if (!right) {
      feedback.push({
        id: cell,
        label,
        correct: false,
        message: `Your result is ${Math.round(value * 100) / 100}, which is not right. ${spec.hint ?? ''}`.trim(),
      });
    } else if (spec.requireFormula && !isFormula) {
      credit += 0.5;
      feedback.push({
        id: cell,
        label,
        correct: false,
        message: 'The number is right, but type it as a formula (start with =) so it updates automatically.',
      });
    } else {
      credit += 1;
      correctCount++;
      if (isFormula) formulaCount++;
      feedback.push({ id: cell, label, correct: true, message: `Correct. ${label} = ${Math.round(value * 100) / 100}.` });
    }
  }
  const evidence = `Completed ${correctCount} of ${cells.length} spreadsheet calculations correctly, using formulas in ${formulaCount} cells.`;
  return finish((credit / cells.length) * 100, passScore, feedback, evidence);
}

/* ----------------------------- Fact check ----------------------------- */

const factAnswer = z.object({
  claims: z.record(z.string(), z.object({ verdict: z.string().max(30), source: z.string().max(30) })),
});

function assessFactCheck(config: Json, rubric: Json, raw: unknown, passScore: number): AssessmentResult {
  const a = parse(factAnswer, raw);
  const ids = Object.keys(rubric.claims);
  const per = 100 / ids.length;
  const feedback: FeedbackItem[] = [];
  let score = 0;
  let fullyCorrect = 0;

  for (const id of ids) {
    const spec = rubric.claims[id];
    const given = a.claims[id];
    const text: string = config.claims.find((c: Json) => c.id === id)?.text ?? id;
    const label = text.length > 70 ? `${text.slice(0, 67)}...` : text;
    if (!given) {
      feedback.push({ id, label, correct: false, message: `Not answered. ${spec.explanation}` });
      continue;
    }
    const verdictOk = given.verdict === spec.verdict;
    const sourceOk = verdictOk && given.source === spec.source;
    if (verdictOk) score += per * 0.6;
    if (sourceOk) {
      score += per * 0.4;
      fullyCorrect++;
    }
    feedback.push({
      id,
      label,
      correct: sourceOk,
      message: sourceOk
        ? `Correct. ${spec.explanation}`
        : verdictOk
          ? `Right verdict, wrong evidence. ${spec.explanation}`
          : `Not quite. ${spec.explanation}`,
    });
  }
  const evidence = `Checked ${ids.length} AI-generated claims against sources and fully verified ${fullyCorrect} of them with the correct evidence.`;
  return finish(score, passScore, feedback, evidence);
}
