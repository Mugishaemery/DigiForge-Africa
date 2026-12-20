# DigiForge Africa: architecture

```
Browser (Next.js 14 + TypeScript + Tailwind + Redux Toolkit / RTK Query)
   │  HTTPS, JSON, Bearer JWT
   ▼
Express API (TypeScript)  ── routes → services → Mongoose models ──►  MongoDB
   │         │
   │         └── assessment.service  (deterministic rubric checks, formula evaluator, sandboxed code tests)
   └── ai.service  ──►  external LLM API (optional) with rule-based fallback
```

## The Proof-of-Skill loop

1. **Learn**: `GET /api/lessons/:id` returns lightweight content blocks.
2. **Practise**: the Forge coach (`POST /api/ai/coach`) gives staged hints.
3. **Mission**: `GET /api/missions/:id` returns only the *public* `config`. The private `rubric` is a `select:false` field.
4. **Assess**: `POST /api/missions/:id/submit` runs `assessSubmission()` against the rubric.
5. **Proof**: a pass creates a `SkillRecord` with evidence text, score and a public verification code (`DF-XXXXXXXXXX`), readable at `/verify/<code>`.

### Why the AI never grades
The model receives lesson text, mission instructions, authored hints and the checker's feedback from the last attempt. It never receives the rubric or answers, and pass/fail comes only from `assessment.service.ts`. Every AI reply is labelled in the UI. With no API key, the coach falls back to the authored hint ladder, so the product always works.

## Mission types

| Type | What the student does | How it is assessed |
|---|---|---|
| `code-fix` | Edits JavaScript | Runs in a fresh `node:vm` context with a 1 s timeout against 5 tests |
| `spreadsheet` | Types formulas into cells | A safe formula parser (no `eval`) supports `+ - * /`, brackets, `SUM/AVERAGE/MIN/MAX`, ranges and cell chains; formulas are required for full credit |
| `fact-check` | Checks 5 AI claims against sources | Verdict (60%) + correct evidence (40%) per claim |
| `phishing` | Flags red flags in a simulated email | Verdict 30, flags 50 (false alarms subtract), safe action 20 |

Add a mission by inserting a document in `seed/content.ts` with a `taskType`, public `config`, private `rubric` and `hints`. Add a new task type by adding a case to `assessSubmission` and a workspace component.

## Data model (Mongoose)

`User`, `Academy`, `Lesson`, `Mission` (config + private rubric), `Submission` (answer, score, feedback, attempt), `SkillRecord` (unique per student+mission, with `verifyCode`), `Progress` (lesson completion). Indexes: unique email, unique slugs, `(student, mission, createdAt)`, unique `(student, lesson)` and `(student, mission)`.

## Low-bandwidth design

System fonts, no images, gzip (`compression`), small JS (~130 kB first load per page), drafts autosaved to `localStorage`, a service worker caching visited pages and lesson/mission/academy API reads (production build), and an offline banner.

## Security notes

bcrypt password hashes, JWT (7 days), role checks on teacher routes, zod validation on every input, Helmet, CORS allow-list, rate limits on auth and AI routes, teacher sign-up protected by an invite code, rubric never serialised to clients.

**Known limits (prototype):** `node:vm` is not a hardened sandbox. Before opening code missions to the public, run student code in an isolated container or worker with CPU/memory limits. Tokens live in `localStorage`; move to httpOnly cookies for production. Teachers currently see all students; add classes/schools next.
