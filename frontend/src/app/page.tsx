'use client';
import Link from 'next/link';
import { useT } from '@/lib/i18n';
import { useAppSelector } from '@/store/hooks';

const academies = [
  { title: 'Digital Productivity', level: 'Foundation', mission: 'School Budget Challenge' },
  { title: 'Cybersecurity & Digital Citizenship', level: 'Foundation', mission: 'Spot the Phishing Message' },
  { title: 'Code & Computational Thinking', level: 'Beginner', mission: 'Fix the Broken Code' },
  { title: 'AI & Emerging Technology', level: 'Beginner', mission: 'Fact or Fiction?' },
  { title: 'Digital Communication & Online Etiquette', level: 'Beginner', mission: 'Student Group Chat Triage' },
  { title: 'Data & Digital Research', level: 'Intermediate', mission: 'District Rainfall Data Summary' },
  { title: 'Web & Digital Systems', level: 'Intermediate', mission: 'Fix the Registration Validator' },
  { title: 'Digital Design & Accessibility', level: 'Intermediate', mission: 'Poster & UI Accessibility Review' },
  { title: 'Digital Entrepreneurship & E-Commerce', level: 'Advanced', mission: 'Student Startup Profit Model' },
  { title: 'Cloud Collaboration & Version Control', level: 'Advanced', mission: 'Production Release Security Audit' },
];

const steps = [
  ['Learn', 'A short lesson explains one skill in plain language.'],
  ['Practise', 'Try the skill in a guided exercise with hints from the Forge coach.'],
  ['Complete a mission', 'Solve a real task: fix code, build a budget, check evidence, inspect an email.'],
  ['Get assessed', 'Clear rules score your work and tell you exactly what to improve.'],
  ['Earn proof', 'Passing adds a record to your Skills Passport that anyone can verify.'],
];

export default function Landing() {
  const t = useT();
  const { user } = useAppSelector((s) => s.auth);

  return (
    <main>
      <section className="blueprint-grid text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
          <div>
            <h1 className="text-5xl font-black leading-[1.05] md:text-7xl">{t('hero.title')}</h1>
            <p className="mt-6 max-w-xl text-lg text-white/80">{t('hero.sub')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {user ? (
                <Link href={user.role === 'teacher' || user.role === 'admin' ? '/teacher' : '/dashboard'} className="btn-primary">{user.role === 'teacher' || user.role === 'admin' ? t('nav.teacher') : t('nav.dashboard')}</Link>
              ) : (
                <>
                  <Link href="/register" className="btn-primary">{t('cta.start')}</Link>
                  <Link href="/login" className="btn border-white bg-transparent text-white hover:bg-white/10">{t('cta.login')}</Link>
                </>
              )}
            </div>
            <p className="mt-4 text-sm text-white/60">For high school students. English and Kinyarwanda. Works on slow connections.</p>
          </div>

          <div className="self-center">
            <Link href="/verify/DF-FORGE26" className="block rotate-2 rounded-lg border-4 border-forge-gold bg-brand-navy p-6 shadow-stamp transition hover:rotate-0">
              <p className="text-sm font-bold text-sun">Skills Passport · verified</p>
              <p className="mt-2 text-2xl font-extrabold">Phishing Detection</p>
              <p className="mt-1 text-white/70">Spotted 5 of 5 red flags and chose the safe response.</p>
              <div className="mt-4 flex items-end justify-between">
                <p className="font-mono text-sm text-white/60">DF-FORGE26</p>
                <p className="text-4xl font-black text-sun">100%</p>
              </div>
            </Link>
            <p className="mt-4 text-center text-xs text-white/50">Sample record · click to preview verification</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="max-w-2xl text-3xl font-extrabold">Completing a lesson is not the same as being able to do it</h2>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Most platforms record that you watched a video. DigiForge records what you can actually do, with the evidence to back it up.
        </p>
        <ol className="mt-8 grid gap-4 md:grid-cols-5">
          {steps.map(([title, text]) => (
            <li key={title} className="card">
              <h3 className="text-lg font-extrabold">{title}</h3>
              <p className="mt-1 text-sm text-ink-soft">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-brand-navy/15 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-3xl font-extrabold">Ten academies across four progression levels</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {academies.map((a) => (
              <article key={a.title} className="card-stamp bg-paper">
                <h3 className="mt-3 text-lg font-extrabold leading-snug">{a.title}</h3>
                <p className="text-sm font-semibold text-blueprint">{a.level}</p>
                <p className="mt-3 text-sm text-ink-soft">Mission: {a.mission}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-14 md:grid-cols-3">
        <div>
          <h3 className="text-xl font-extrabold">A coach that teaches</h3>
          <p className="mt-2 text-ink-soft">The Forge coach gives hints in steps and explains your mistakes. It never decides your score, and its answers are always labelled.</p>
        </div>
        <div>
          <h3 className="text-xl font-extrabold">Built for real connections</h3>
          <p className="mt-2 text-ink-soft">Lightweight pages, no downloaded fonts, work saved as you type, and lessons you can reopen offline.</p>
        </div>
        <div>
          <h3 className="text-xl font-extrabold">Made for teachers too</h3>
          <p className="mt-2 text-ink-soft">See who is stuck and which parts of a mission students miss most, then teach to the gap.</p>
        </div>
      </section>

      <footer className="bg-brand-navy py-12 text-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 md:flex-row md:items-start">
          <div>
            <p className="text-lg font-extrabold text-white">DigiForge Africa</p>
            <p className="mt-1 max-w-sm text-sm text-white/75">
              Practical digital skills, interactive missions, and verifiable credentials for African high school students.
            </p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-6 text-sm font-semibold">
            <Link href="/register" className="text-white/85 hover:text-forge-gold">Start learning</Link>
            <Link href="/login" className="text-white/85 hover:text-forge-gold">Sign in</Link>
            <Link href="/dashboard" className="text-white/85 hover:text-forge-gold">Dashboard</Link>
            <Link href="/passport" className="text-white/85 hover:text-forge-gold">Skills Passport</Link>
          </nav>
        </div>
        <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-white/60">
          <p>DigiForge Africa · Learn. Build. Prove.</p>
          <p>English & Kinyarwanda · Low-bandwidth ready</p>
        </div>
      </footer>
    </main>
  );
}
