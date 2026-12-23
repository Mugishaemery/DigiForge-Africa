'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import AuthGuard from '@/components/AuthGuard';
import CoachPanel from '@/components/CoachPanel';
import LessonBlocks from '@/components/LessonBlocks';
import { ErrorBox, PageShell } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { errorMessage, useCompleteLessonMutation, useLessonQuery } from '@/store/api';
import { useAppSelector } from '@/store/hooks';

function LessonView() {
  const t = useT();
  const { id } = useParams<{ id: string }>();
  const role = useAppSelector((s) => s.auth.user?.role);
  const isTeacher = role === 'teacher' || role === 'admin';
  const { data, isLoading, error } = useLessonQuery(id);
  const [complete, { isLoading: completing, error: completeError }] = useCompleteLessonMutation();

  return (
    <PageShell>
      {isLoading && <p className="text-ink-soft">{t('common.loading')}</p>}
      {error && <ErrorBox message={errorMessage(error)} />}
      {data && (
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <article>
            <Link href={`/academies/${data.academy.slug}`} className="text-sm font-bold text-blueprint underline">← {data.academy.title}</Link>
            <h1 className="mt-2 text-3xl font-extrabold">{data.lesson.title}</h1>
            <p className="mt-1 text-ink-soft">{data.lesson.summary} · {data.lesson.minutes} min</p>

            <div className="card mt-5 bg-blueprint-light/50">
              <h2 className="font-extrabold">You will learn to</h2>
              <ul className="mt-1 list-disc pl-6 text-sm">
                {data.lesson.objectives.map((o) => <li key={o}>{o}</li>)}
              </ul>
            </div>

            <div className="mt-6"><LessonBlocks blocks={data.lesson.blocks} /></div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {isTeacher ? (
                <span className="badge">Teacher preview · student completion disabled</span>
              ) : data.completed ? (
                <span className="badge !border-leaf !bg-leaf-light !px-3 !py-1.5 !text-leaf">✓ {t('common.completed')}</span>
              ) : (
                <button className="btn-dark" disabled={completing} onClick={() => complete(id)}>{t('common.markComplete')}</button>
              )}
            </div>
            {completeError && <div className="mt-3"><ErrorBox message={errorMessage(completeError)} /></div>}

            {data.missions.length > 0 && (
              <section className="mt-10">
                <h2 className="text-xl font-extrabold">Put it into practice</h2>
                <ul className="mt-3 space-y-3">
                  {data.missions.map((m) => (
                    <li key={m.id}>
                      <Link href={`/missions/${m.id}`} className="card-stamp flex items-center justify-between gap-3 hover:bg-sun-light">
                        <span>
                          <span className="block text-lg font-extrabold">{m.title}</span>
                          <span className="text-sm text-ink-soft">{m.brief}</span>
                        </span>
                        <span className="btn-primary shrink-0 !py-1">{m.stats.passed ? t('common.passed') : t('common.start')}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <CoachPanel lessonId={id} />
          </aside>
        </div>
      )}
    </PageShell>
  );
}

export default function LessonPage() {
  return (
    <AuthGuard>
      <LessonView />
    </AuthGuard>
  );
}
