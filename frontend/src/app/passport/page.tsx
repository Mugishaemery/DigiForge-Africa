'use client';
import Link from 'next/link';
import { useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import { ErrorBox, PageShell } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { errorMessage, usePassportQuery } from '@/store/api';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function PassportView() {
  const t = useT();
  const { data, isLoading, error } = usePassportQuery();
  const [copied, setCopied] = useState('');

  async function copyLink(code: string) {
    const url = `${window.location.origin}/verify/${code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(code);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      window.prompt('Copy this link', url);
    }
  }

  return (
    <PageShell>
      <h1 className="text-3xl font-extrabold">{t('passport.title')}</h1>
      {data && <p className="mt-1 text-ink-soft">{data.student.name}</p>}
      {isLoading && <p className="mt-6 text-ink-soft">{t('common.loading')}</p>}
      {error && <div className="mt-6"><ErrorBox message={errorMessage(error)} /></div>}

      {data && data.records.length === 0 && (
        <div className="card-stamp mt-6 max-w-lg">
          <p>{t('passport.empty')}</p>
          <Link href="/academies/cyber" className="btn-primary mt-4">{t('common.start')}</Link>
        </div>
      )}

      {data && data.records.length > 0 && (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.records.map((r) => (
            <li key={r.id} className="rotate-[-0.6deg] rounded-lg border-4 border-ink bg-white p-5 shadow-stamp odd:rotate-[0.6deg]">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-ink-soft"><span aria-hidden>{r.academy.icon}</span> {r.academy.title}</p>
                <p className="text-3xl font-black text-leaf">{r.score}%</p>
              </div>
              <h2 className="mt-2 text-xl font-extrabold">{r.skill}</h2>
              <p className="mt-1 text-sm text-ink-soft">{r.evidence}</p>
              <p className="mt-3 text-xs font-semibold text-ink-faint">Mission: {r.missionTitle} · {formatDate(r.achievedAt)}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-ink/30 pt-3">
                <p className="font-mono text-xs font-bold">{r.verifyCode}</p>
                <div className="flex gap-2">
                  <Link href={`/verify/${r.verifyCode}`} className="btn-ghost !px-2 !py-1 text-xs">Verify</Link>
                  <button className="btn-ghost !px-2 !py-1 text-xs" onClick={() => copyLink(r.verifyCode)}>{copied === r.verifyCode ? 'Copied' : 'Copy link'}</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}

export default function PassportPage() {
  return (
    <AuthGuard>
      <PassportView />
    </AuthGuard>
  );
}
