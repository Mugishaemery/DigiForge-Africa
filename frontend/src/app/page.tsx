'use client';
import Link from 'next/link';
import { useT } from '@/lib/i18n';
import { useAppSelector } from '@/store/hooks';

const academies = [
  {
    title: 'Code & Computational Thinking',
    tag: 'Learn to build',
    mission: 'Fix the Broken Code',
    icon: (
      <svg className="h-7 w-7 text-blueprint" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    title: 'Digital Productivity',
    tag: 'Learn to work',
    mission: 'School Budget Challenge',
    icon: (
      <svg className="h-7 w-7 text-blueprint" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="9" y1="21" x2="9" y2="9" />
      </svg>
    ),
  },
  {
    title: 'AI & Emerging Technology',
    tag: 'Learn to think',
    mission: 'Fact or Fiction?',
    icon: (
      <svg className="h-7 w-7 text-blueprint" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="9" y="9" width="6" height="6" />
        <line x1="9" y1="1" x2="9" y2="4" />
        <line x1="15" y1="1" x2="15" y2="4" />
        <line x1="9" y1="20" x2="9" y2="23" />
        <line x1="15" y1="20" x2="15" y2="23" />
      </svg>
    ),
  },
  {
    title: 'Cybersecurity & Digital Citizenship',
    tag: 'Learn to protect',
    mission: 'Spot the Phishing Message',
    icon: (
      <svg className="h-7 w-7 text-blueprint" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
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
                <Link href="/dashboard" className="btn-primary">{t('nav.dashboard')}</Link>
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
            <div className="rotate-2 rounded-lg border-4 border-forge-gold bg-brand-navy p-6 shadow-stamp">
              <p className="text-sm font-bold text-sun">Skills Passport · verified</p>
              <p className="mt-2 text-2xl font-extrabold">Phishing Detection</p>
              <p className="mt-1 text-white/70">Spotted 5 of 5 red flags and chose the safe response.</p>
              <div className="mt-4 flex items-end justify-between">
                <p className="font-mono text-sm text-white/60">DF-7A3C9E1B20</p>
                <p className="text-4xl font-black text-sun">100%</p>
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-white/50">Sample record</p>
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

      <section className="border-y-2 border-ink bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-3xl font-extrabold">Four academies, one mission each to start</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {academies.map((a) => (
              <article key={a.title} className="card-stamp bg-paper">
                <div aria-hidden>{a.icon}</div>
                <h3 className="mt-3 text-lg font-extrabold leading-snug">{a.title}</h3>
                <p className="text-sm font-semibold text-blueprint">{a.tag}</p>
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
