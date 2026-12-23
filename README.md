# DigiForge Africa: Learn. Build. Prove.

An AI-assisted, evidence-based digital skills platform for African high school students. Instead of recording that a student *finished a lesson*, DigiForge records what the student can *actually do*: the **Proof-of-Skill Learning System**.

**Category:** EdTech / AI / Digital Skills · **Stack:** Next.js, TypeScript, Tailwind CSS, Redux Toolkit, Node.js, Express.js, MongoDB (Mongoose)

## 1. Purpose & Vision: Learning → Practical Experience → Employability

DigiForge Africa is an AI-powered digital skills and practical learning platform built to help African youth develop **market-ready technology skills**, gain **hands-on practical experience**, and become **employable**.

![DigiForge Africa Vision Pipeline](docs/assets/vision-pipeline.svg)

**The Problem.** Traditional education often stops at theory, leaving young people with:
- Limited access to quality, structured digital skills training.
- A gap between classroom theory and real workplace requirements.
- Insufficient opportunities to practise real-world technical tasks.
- Difficulty proving practical competencies to potential employers.
- Limited access to personalized learning support.

**How DigiForge Africa Solves It.**
1. **Digital Learning Academies:** 10 academies across 4 levels (*Foundation*, *Beginner*, *Intermediate*, *Advanced*) and 3 specialized career pathways.
2. **Practical Missions:** 10 simulated workplace tasks (code debugging, spreadsheet formulas, evidence auditing, and phishing simulations) graded deterministically against rubrics.
3. **AI Learning Coach (Forge):** Staged 3-level hints and skills-gap diagnosis that guide learners without revealing answers or replacing grading.
4. **Skills Passport:** Tamper-evident credentials with public verification (`/verify/<code>`), scannable QR codes, printable landscape PDFs, and downloadable PNG certificates.

## 2. Key features

| Feature | Status |
|---|---|
| Register / login, JWT, roles (student, teacher, admin) | Done |
| Student dashboard: missions, skills, streak, progress, recommended next step, skill gaps | Done |
| 10 academies (Foundation, Beginner, Intermediate, Advanced), 24 lessons, 10 interactive missions (code, spreadsheet, evidence check, phishing simulation) | Done |
| Deterministic assessment with per-item feedback and attempts | Done |
| **Forge AI coach**: staged hints, explains mistakes, AI-labelled, never grades | Done (external AI API or built-in fallback) |
| **Skills Passport** + public verification page (`/verify/<code>`) | Done |
| Teacher dashboard: student table, mission pass rates, most-missed items | Done |
| English + Kinyarwanda interface | Basic (UI strings; lesson content is English) |
| Low-bandwidth/offline: system fonts, gzip, autosaved drafts, service worker, offline banner | Basic |
| Leaderboards, mission authoring tools, school accounts | Later |

![DigiForge Proof-of-Skill Engine](docs/assets/architecture-flow.svg)

## 3. Project structure

```
digiforge-africa/
├── frontend/           Next.js 14, TypeScript, Tailwind CSS, Redux Toolkit
│   └── src/ app (pages) · components · store · lib
├── backend/            Node.js & Express.js TypeScript APIs
│   └── src/ middleware · routes · services · tests
├── database/           MongoDB (Mongoose) models, connection config & seed scripts
│   └── config · models · seed
├── docs/               PRODUCT_CONCEPT.md · ARCHITECTURE.md · DEMO_SCRIPT.md
├── docker-compose.yml  Local MongoDB
└── README.md           Overview, stack, setup & AI usage
```

## 4. Run it locally

**Prerequisites:** Node.js 18.17 or newer, npm, and MongoDB (Docker, a local install, or a free MongoDB Atlas cluster).

```bash
# 1. Install everything
npm install              # root helper (concurrently)
npm run install:all      # backend + frontend dependencies

# 2. Configure environment
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
#   Windows (cmd):  copy backend\.env.example backend\.env  &  copy frontend\.env.example frontend\.env.local

# 3. Start MongoDB (pick one)
docker compose up -d                       # local MongoDB in Docker
#   or put your Atlas connection string in backend/.env as MONGODB_URI

# 4. Load learning content, demo accounts and a sample class
npm run seed:demo

# 5. Run API (http://localhost:5000) and web app (http://localhost:3000) together
npm run dev
```

Open **http://localhost:3000**.

| Demo account | Email | Password |
|---|---|---|
| Student | `student@digiforge.africa` | `Student123!` |
| Teacher | `teacher@digiforge.africa` | `Teacher123!` |

`npm run seed` loads content and the two demo accounts only. `seed:demo` also adds five sample students with attempts so the teacher dashboard has data. Seeding is safe to re-run: content is upserted, existing users are kept.

To register your own teacher account, tick "I am a teacher" and use the invite code from `TEACHER_INVITE_CODE` in `backend/.env` (default `FORGE-TEACHER-2026`; change it).

### Run the tests

```bash
npm test          # 29 unit checks: formula parser, all four assessors, sandbox safety, streaks (no DB needed)
npm run smoke     # 19 end-to-end API checks (needs the API running and a seeded DB)
npm run typecheck # TypeScript for both apps
npm run build     # production builds
```

### Optional: connect a real AI model

Add a key to `backend/.env`:

```
ANTHROPIC_API_KEY=your-key
AI_MODEL=claude-sonnet-5-5
```

Restart the API. The startup log shows `AI coach mode: external AI API`. Without a key, the coach uses the authored hint ladder, so the demo never depends on the internet.

## 5. Push to GitHub

Create an empty repository on GitHub (no README, no .gitignore), then:

```bash
cd digiforge-africa
git init
git branch -M main
git add .
git commit -m "feat: DigiForge Africa MVP"
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Team workflow from the blueprint (feature branches, PRs into `main`):

```bash
git checkout -b backend && git push -u origin backend
git checkout -b frontend-dashboard && git push -u origin frontend-dashboard
git checkout -b frontend-missions && git push -u origin frontend-missions
git checkout main
```

`.env` files are git-ignored. Never commit secrets.

## 6. Deploy (free tiers)

1. **Database:** create a free MongoDB Atlas cluster, add a database user, allow network access, copy the connection string.
2. **Backend (Render or Railway):** root directory `backend`, build `npm install && npm run build`, start `npm start`. Environment: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET` (long random string), `CLIENT_ORIGIN` (your Vercel URL), `TEACHER_INVITE_CODE`, optional `ANTHROPIC_API_KEY`. Seed once: run `npm run seed:prod` (add `-- --demo` for sample data) from the service shell.
3. **Frontend (Vercel):** root directory `frontend`, environment `NEXT_PUBLIC_API_URL=https://<your-backend>/api`.
4. Re-check CORS: `CLIENT_ORIGIN` must exactly match the frontend origin (comma-separate several).

## 7. API summary

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` · `/api/auth/login` | - | Create account / sign in |
| GET | `/api/auth/me` | any | Current user |
| GET | `/api/academies` | - | List academies with counts |
| GET | `/api/academies/:slug` | any | Lessons + missions with my status |
| GET / POST | `/api/lessons/:id` · `/api/lessons/:id/complete` | any | Lesson content / mark complete |
| GET | `/api/missions` · `/api/missions/:id` | any | Mission list / details (no answers) |
| POST | `/api/missions/:id/submit` | any | Submit and get assessment |
| GET | `/api/progress/me` | any | Stats, per-academy progress, gaps, next step |
| GET | `/api/passport/me` | any | My Skills Passport |
| GET | `/api/passport/verify/:code` | - | Public verification of a skill record |
| POST | `/api/ai/coach` | any | Forge coach (rate limited) |
| GET | `/api/teacher/students` · `/api/teacher/missions` | teacher/admin | Class insights |

## 8. How AI is used, and its limits

- The coach receives lesson text, mission instructions, authored hints (up to the requested level) and the automatic checker's feedback from the student's last attempt. It is instructed to hint, not solve.
- It **never receives the rubric or answers**, and it **never decides a score**. Passing is decided by deterministic checks only.
- Every reply is labelled "AI-generated guidance" or "Built-in hint".
- Limits: LLM output can be wrong or ignore instructions; hence the label, the separation from grading, the rate limit and the fallback. Kinyarwanda output from a model should be reviewed by a speaker before wide use.

## 9. Honest limitations (read before demoing or deploying)

- `node:vm` runs student code with a 1 s timeout and no host objects, but it is **not a hardened sandbox**. Use isolated containers/workers before public launch.
- Kinyarwanda UI strings are a first draft: have a native speaker review them. Lesson and mission content is English only.
- The service worker is registered only in production builds (`npm run build && npm --prefix frontend start`).
- JWTs are stored in `localStorage` for simplicity. Move to httpOnly cookies for production.
- Teachers see all students; classes/schools are future work.

## 10. Scalability (60,000+ Learners Across 10 Countries)

DigiForge Africa is engineered to scale smoothly as the NextGen Skills program expands toward 60,000+ students across 10 African countries:

- **Stateless Horizontal API:** Authentication uses signed JWTs with zero server-side session memory, allowing the Node.js/Express API to scale across multiple instances behind a load balancer.
- **Database Indexing & Aggregation:** Compound MongoDB indexes on `{ student, mission, createdAt }` and `{ student, lesson }` keep dashboard and analytics queries fast as submissions grow into the millions, paired with `lean()` read projections.
- **Low-Bandwidth & Edge Caching:** Public academy endpoints send `Cache-Control` headers, Redux RTK Query caches responses in client memory for 5 minutes, mission editors are dynamically code-split, and Next.js serves self-hosted `Work Sans` font subsets with gzip compression and offline draft persistence.
- **Multi-Country Localization Ready:** Interface strings are decoupled into `frontend/src/lib/i18n.ts` (currently English and Kinyarwanda), enabling rapid addition of Swahili, French, and other regional languages without touching component logic.

## 11. Future improvements

Teacher-authored missions, class and school accounts, more African languages, leaderboards, partnerships with industry for real-world challenges.

See `docs/ARCHITECTURE.md` and `docs/DEMO_SCRIPT.md`.

