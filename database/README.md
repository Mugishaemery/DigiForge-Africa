# Database Layer (MongoDB / Mongoose)

This directory contains the Mongoose schemas, compound indexes, connection setup, and seed scripts for DigiForge Africa.

## Structure

- `config/database.ts` — MongoDB connection helper using `MONGODB_URI`.
- `models/` — Mongoose schemas (`User`, `Academy`, `Lesson`, `Mission`, `Progress`, `Submission`, `SkillRecord`).
- `seed/` — Curriculum content (`content.ts`) and idempotent database seeder (`seed.ts`).

## Key Indexes

- `Progress`: unique compound index `{ student: 1, lesson: 1 }` for fast lesson-completion lookups.
- `Submission`: compound index `{ student: 1, mission: 1, createdAt: -1 }` for student attempt history and best-score aggregation.
- `SkillRecord`: unique verification code index for public Skills Passport lookups (`/verify/:code`).
