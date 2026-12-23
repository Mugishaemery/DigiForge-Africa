'use client';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import AuthGuard from '@/components/AuthGuard';
import { ErrorBox, PageShell, taskLabel } from '@/components/ui';
import { useLocalize, useT } from '@/lib/i18n';
import { errorMessage, useAcademiesQuery, useAcademyQuery } from '@/store/api';

function AcademyView() {
  const t = useT();
  const loc = useLocalize();
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { data, isLoading, error } = useAcademyQuery(slug);
  const { data: all } = useAcademiesQuery();
  const searchParams = useSearchParams();
  const selectedLevel = searchParams.get('level') || 'All';
  const levels = ['All', 'Foundation', 'Beginner', 'Intermediate', 'Advanced'];

  return (
    <PageShell>
      {all && (
        <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Academies">
          {levels.map((lvl) => (
            <button key={loc(lvl)} type="button" onClick={() => { const first = all.academies.find((x) => lvl === 'All' || x.level === lvl) || all.academies[0]; router.push('/academies/' + first.slug + (lvl === 'All' ? '' : '?level=' + lvl)); }} className={`rounded-md border border-ink px-2.5 py-1 text-xs font-bold ${selectedLevel === lvl ? 'bg-blueprint text-white' : 'bg-white text-ink hover:bg-blueprint-light'}`}>
              {lvl}
            </button>
          ))}
          <span className="w-full" />
          {all.academies.filter((a) => selectedLevel === 'All' || a.level === selectedLevel ).map((a) => (
            <Link key={a.slug} href={`/academies/${a.slug}${selectedLevel === 'All' ? '' : '?level=' + selectedLevel}`} className={`rounded-md border-2 border-ink px-3 py-1.5 text-sm font-bold ${a.slug === slug ? 'bg-ink text-white' : 'bg-white hover:bg-blueprint-light'}`}>
              {a.title.split(' &')[0]}
            </Link>
          ))}
        </div>
      )}
      {isLoading && <p className="text-ink-soft">{t('common.loading')}</p>}
      {error && <ErrorBox message={errorMessage(error)} />}
      {data && (
        <>
          <header>
            <p className="text-xs font-bold text-blueprint">{loc(data.academy.level)}</p>
            <h1 className="mt-1 text-3xl font-extrabold">{loc(data.academy.title)}</h1>
            <p className="mt-1 max-w-2xl text-ink-soft">{data.academy.description}</p>
          </header>

          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <section>
              <h2 className="text-xl font-extrabold">{t('acad.lessons')}</h2>
              <ul className="mt-3 space-y-3">
                {data.lessons.map((l) => (
                  <li key={l.id}>
                    <Link href={`/lessons/${l.id}`} className="card block hover:bg-blueprint-light">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-mono text-xs font-bold text-blueprint">{l.minutes} min</p>
                          <h3 className="mt-0.5 font-extrabold">{l.title}</h3>
                          <p className="text-sm text-ink-soft">{l.summary}</p>
                        </div>
                        {l.completed && <span className="badge !border-leaf !bg-leaf-light !text-leaf">{t('common.completed')}</span>}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-extrabold">{t('acad.missions')}</h2>
              <ul className="mt-3 space-y-3">
                {data.missions.map((m) => (
                  <li key={m.id}>
                    <Link href={`/missions/${m.id}`} className="card-stamp block hover:bg-sun-light">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="flex flex-wrap gap-3">
                            <span className="badge">{taskLabel[m.taskType]}</span>
                            <span className="badge">{loc(m.difficulty)}</span>
                          </p>
                          <h3 className="mt-1 text-lg font-extrabold">{loc(m.title)}</h3>
                          <p className="text-sm text-ink-soft">{m.brief}</p>
                          <p className="mt-2 text-xs font-bold text-blueprint">Skill: {m.skill}</p>
                        </div>
                        <div className="text-right text-sm">
                          {m.stats.passed ? (
                            <span className="badge !border-leaf !bg-leaf-light !text-leaf">{t('common.passed')} {m.stats.best}%</span>
                          ) : m.stats.attempts > 0 ? (
                            <span className="badge">{t('common.best')} {m.stats.best}%</span>
                          ) : (
                            <span className="btn-primary !py-1">{t('common.start')}</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </PageShell>
  );
}

export default function AcademyPage() {
  return (
    <AuthGuard>
      <AcademyView />
    </AuthGuard>
  );
}
