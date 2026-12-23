'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { type ComponentType, useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import CoachPanel from '@/components/CoachPanel';
import type { MissionProps } from '@/components/missions/types';
import { ErrorBox, FeedbackList, PageShell, taskLabel } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { enqueueSubmission } from '@/lib/offlineQueue';
import type { SubmitResult, TaskType } from '@/lib/types';
import { errorMessage, useMissionQuery, useSubmitMissionMutation } from '@/store/api';
import { useAppSelector } from '@/store/hooks';

const loadingWorkspace = () => <p className="card text-sm text-ink-soft">Loading workspace...</p>;

const workspaces: Record<TaskType, ComponentType<MissionProps>> = {
  'code-fix': dynamic(() => import('@/components/missions/CodeMission'), { loading: loadingWorkspace }),
  spreadsheet: dynamic(() => import('@/components/missions/SpreadsheetMission'), { loading: loadingWorkspace }),
  'fact-check': dynamic(() => import('@/components/missions/FactCheckMission'), { loading: loadingWorkspace }),
  phishing: dynamic(() => import('@/components/missions/PhishingMission'), { loading: loadingWorkspace }),
};

function MissionView() {
  const t = useT();
  const { id } = useParams<{ id: string }>();
  const user = useAppSelector((s) => s.auth.user);
  const userId = user?.id;
  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';
  const { data, isLoading, error } = useMissionQuery(id);
  const [submit, { isLoading: submitting }] = useSubmitMissionMutation();
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [submitError, setSubmitError] = useState('');
  const [queuedNotice, setQueuedNotice] = useState('');
  const [round, setRound] = useState(0);

  async function onSubmit(answer: unknown) {
    setSubmitError('');
    setQueuedNotice('');
    if (typeof navigator !== 'undefined' && !navigator.onLine && m) {
      enqueueSubmission({ missionId: id, missionTitle: m.title, answer });
      setQueuedNotice('Saved offline. Your answers will sync and grade automatically as soon as your connection returns.');
      return;
    }
    try {
      const r = await submit({ id, answer }).unwrap();
      setResult(r);
      if (r.passed) {
        try {
          localStorage.removeItem(`df_draft_${userId}_${id}`);
        } catch {
          /* ignore */
        }
      }
      requestAnimationFrame(() => document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (e) {
      if (typeof navigator !== 'undefined' && !navigator.onLine && m) {
        enqueueSubmission({ missionId: id, missionTitle: m.title, answer });
        setQueuedNotice('Saved offline. Your answers will sync and grade automatically as soon as your connection returns.');
      } else {
        setSubmitError(errorMessage(e));
      }
    }
  }

  const m = data?.mission;
  const Workspace = m ? workspaces[m.taskType] : null;

  return (
    <PageShell>
      {isLoading && <p className="text-ink-soft">{t('common.loading')}</p>}
      {error && <ErrorBox message={errorMessage(error)} />}
      {m && Workspace && (
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div>
            <Link href={`/academies/${m.academy.slug}`} className="text-sm font-bold text-blueprint underline">← {m.academy.title}</Link>
            <div className="mt-2 flex flex-wrap gap-3">
              <span className="badge">{taskLabel[m.taskType]}</span>
              <span className="badge">{m.difficulty}</span>
              <span className="badge">Pass mark {m.passScore}%</span>
              {data.stats.best > 0 && <span className="badge">{t('common.best')} {data.stats.best}%</span>}
            </div>
            <h1 className="mt-2 text-3xl font-extrabold">{m.title}</h1>
            <p className="mt-1 text-ink-soft">{m.brief}</p>

            <ol className="card mt-5 list-decimal space-y-1 bg-blueprint-light/50 pl-9 text-sm">
              {m.instructions.map((i) => <li key={i}>{i}</li>)}
            </ol>

            <section className="mt-6" aria-label="Mission workspace">
              <Workspace
                key={round}
                config={m.config}
                draftKey={`df_draft_${userId}_${id}`}
                disabled={submitting || isTeacher}
                submitLabel={isTeacher ? 'Teacher preview only' : submitting ? t('common.loading') : t('common.submit')}
                onSubmit={onSubmit}
              />
              {queuedNotice && <div role="status" className="card mt-3 bg-sun-light text-sm font-bold text-ink">{queuedNotice}</div>}
              {submitError && <div className="mt-3"><ErrorBox message={submitError} /></div>}
            </section>

            {result && (
              <section id="result" className="mt-8 scroll-mt-24" aria-live="polite">
                <div className={`card-stamp ${result.passed ? 'bg-leaf-light' : 'bg-white'}`}>
                  <p className="text-sm font-bold text-ink-soft">Attempt {result.attempt}</p>
                  <p className="text-4xl font-black">{result.score}%</p>
                  <p className="mt-1 text-lg font-extrabold">
                    {result.passed ? `${t('common.passed')}! Skill unlocked: ${m.skill}` : `${t('common.notYet')}. You need ${result.passScore}% to pass.`}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {result.passed && <Link href="/passport" className="btn-primary">Open my Skills Passport</Link>}
                    <button className="btn-ghost" onClick={() => { setResult(null); setRound((r) => r + 1); }}>{t('common.tryAgain')}</button>
                  </div>
                </div>
                <h2 className="mb-3 mt-6 text-xl font-extrabold">Feedback</h2>
                <FeedbackList items={result.feedback} />
              </section>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <CoachPanel missionId={id} canExplainMistakes={!!result || !!data.lastAttempt} key={`coach-${result?.attempt ?? 0}`} />
          </aside>
        </div>
      )}
    </PageShell>
  );
}

export default function MissionPage() {
  return (
    <AuthGuard>
      <MissionView />
    </AuthGuard>
  );
}
