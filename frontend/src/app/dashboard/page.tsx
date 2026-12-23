'use client';
import Link from 'next/link';
import AuthGuard from '@/components/AuthGuard';
import { ErrorBox, PageShell, ProgressBar } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { errorMessage, useProgressQuery } from '@/store/api';
import { useAppSelector } from '@/store/hooks';

interface Pathway {
  id: string;
  title: string;
  goal: string;
  percent: number;
  academies: { slug: string; title: string; percent: number }[];
  nextSlug: string;
}

interface DetailedGap {
  missionId: string;
  title: string;
  skill?: string;
  bestScore: number;
  weakConcepts?: string[];
  lessonId?: string | null;
  lessonTitle?: string | null;
}

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="card">
      <p className="text-4xl font-black">{value}</p>
      <p className="mt-1 text-sm font-semibold text-ink-soft">{label}</p>
    </div>
  );
}

function Dashboard() {
  const t = useT();
  const user = useAppSelector((s) => s.auth.user);
  const { data, isLoading, error, refetch } = useProgressQuery();
  const token = useAppSelector((s) => s.auth.token);
  const note = (data as typeof data & { teacherNote?: { message: string; from: string; missionId?: string } | null })?.teacherNote;
  const pathways = ((data as typeof data & { pathways?: Pathway[] })?.pathways ?? []);
  const gaps = ((data?.gaps ?? []) as DetailedGap[]);

  async function dismissNote() {
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    await fetch(`${base}/progress/note`, { method: 'DELETE', headers: token ? { Authorization: `Bearer ${token}` } : {} });
    refetch();
  }

  return (
    <PageShell>
      <h1 className="text-3xl font-extrabold">{t('dash.welcome')}, {user?.name.split(' ')[0]}</h1>

      {isLoading && <p className="mt-6 text-ink-soft">{t('common.loading')}</p>}
      {error && <div className="mt-6"><ErrorBox message={errorMessage(error)} /></div>}

      {data && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            <Stat value={data.stats.missionsCompleted} label={t('dash.missions')} />
            <Stat value={data.stats.skillsEarned} label={t('dash.skills')} />
            <Stat value={data.stats.streakDays} label={t('dash.streak')} />
            <Stat value={`${data.stats.progressPercent}%`} label={t('dash.progress')} />
          </div>

          {note && (
            <section className="card-stamp mt-8 flex flex-wrap items-center justify-between gap-4 bg-blueprint-light">
              <div>
                <h2 className="text-xs font-bold text-blueprint">Message from {note.from}</h2>
                <p className="mt-1 font-semibold text-ink">{note.message}</p>
              </div>
              <div className="flex gap-2">
                {note.missionId && <Link href={`/missions/${note.missionId}`} className="btn-primary !py-1.5 text-xs">Open mission</Link>}
                <button type="button" onClick={dismissNote} className="btn-ghost !py-1.5 text-xs">Dismiss</button>
              </div>
            </section>
          )}

          {data.recommended && (
            <section className="card-stamp mt-8 flex flex-wrap items-center justify-between gap-4 bg-sun-light">
              <div>
                <h2 className="text-sm font-bold text-ink-soft">{t('dash.continue')}</h2>
                <p className="text-xl font-extrabold">{data.recommended.title}</p>
                <p className="text-sm text-ink-soft">{data.recommended.reason}</p>
              </div>
              <Link href={`/missions/${data.recommended.missionId}`} className="btn-primary">{t('common.continue')}</Link>
            </section>
          )}

          {pathways.length > 0 && (
            <section className="mt-10">
              <h2 className="text-2xl font-extrabold">Specialized learning pathways</h2>
              <p className="mt-1 text-sm text-ink-soft">Follow a focused track to build job-ready skills step by step.</p>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {pathways.map((p) => (
                  <article key={p.id} className="card-stamp flex flex-col justify-between bg-white">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-extrabold leading-snug">{p.title}</h3>
                        <span className="text-xl font-black text-blueprint">{p.percent}%</span>
                      </div>
                      <p className="mt-1 text-xs text-ink-soft">{p.goal}</p>
                      <div className="mt-3"><ProgressBar value={p.percent} label={p.title} /></div>
                      <ul className="mt-3 space-y-1 text-xs text-ink-soft">
                        {p.academies.map((ac) => (
                          <li key={ac.slug} className="flex justify-between gap-2">
                            <span>{ac.title.split(' &')[0]}</span>
                            <span className="font-bold">{ac.percent}%</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Link href={`/academies/${p.nextSlug}`} className="btn-ghost mt-4 w-full !py-1.5 text-xs">
                      {p.percent === 100 ? 'Review pathway' : 'Continue pathway'}
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          )}

          <section className="mt-10">
            <h2 className="text-2xl font-extrabold">{t('dash.academies')}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {data.academies.map((a) => (
                <Link key={a.slug} href={`/academies/${a.slug}`} className="card block transition hover:-translate-y-0.5 hover:shadow-stamp">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-extrabold leading-snug">{a.title}</h3>
                      <p className="mt-1 text-sm text-ink-soft">{a.lessonsDone}/{a.lessonsTotal} lessons · {a.missionsPassed}/{a.missionsTotal} missions</p>
                    </div>
                    <p className="text-2xl font-black">{a.percent}%</p>
                  </div>
                  <div className="mt-3"><ProgressBar value={a.percent} label={a.title} /></div>
                </Link>
              ))}
            </div>
          </section>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <section>
              <h2 className="text-xl font-extrabold">{t('dash.gaps')}</h2>
              {gaps.length === 0 ? (
                <p className="mt-2 text-sm text-ink-soft">No open gaps. Every mission you have tried is passed.</p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {gaps.map((g) => (
                    <li key={g.missionId} className="card !py-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold">{g.title}</span>
                        <span className="badge">best {g.bestScore}%</span>
                      </div>
                      {g.weakConcepts && g.weakConcepts.length > 0 && (
                        <p className="mt-1 text-xs text-ink-soft">Focus area: {g.weakConcepts.join(' · ')}</p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Link href={`/missions/${g.missionId}`} className="btn-primary !px-2.5 !py-1 text-xs">Retry mission</Link>
                        {g.lessonId && (
                          <Link href={`/lessons/${g.lessonId}`} className="btn-ghost !px-2.5 !py-1 text-xs">
                            Review lesson{g.lessonTitle ? `: ${g.lessonTitle}` : ''}
                          </Link>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section>
              <h2 className="text-xl font-extrabold">{t('dash.recent')}</h2>
              {data.recent.length === 0 ? (
                <p className="mt-2 text-sm text-ink-soft">Nothing yet. Pick an academy and start your first mission.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {data.recent.map((r, i) => (
                    <li key={i} className="card flex items-center justify-between !py-3 text-sm">
                      <span className="font-bold">{r.title}</span>
                      <span className={`badge ${r.passed ? '!border-leaf !bg-leaf-light !text-leaf' : '!border-brick !bg-brick-light !text-brick'}`}>
                        {r.score}% · {r.passed ? t('common.passed') : t('common.notYet')}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </PageShell>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <Dashboard />
    </AuthGuard>
  );
}
