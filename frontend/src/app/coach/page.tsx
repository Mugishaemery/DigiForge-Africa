'use client';
import Link from 'next/link';
import AuthGuard from '@/components/AuthGuard';
import CoachPanel from '@/components/CoachPanel';
import { PageShell } from '@/components/ui';
import { useProgressQuery } from '@/store/api';

function CoachView() {
  const { data } = useProgressQuery();
  return (
    <PageShell>
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-extrabold">Forge learning coach</h1>
        <p className="mt-1 text-ink-soft">
          For the best hints, open a lesson or mission and ask from there, so the coach knows exactly what you are working on.
        </p>
        {data?.recommended && (
          <p className="mt-3 text-sm">
            Suggested next: <Link className="font-bold text-blueprint underline" href={`/missions/${data.recommended.missionId}`}>{data.recommended.title}</Link>
          </p>
        )}
        <div className="mt-6"><CoachPanel /></div>
      </div>
    </PageShell>
  );
}

export default function CoachPage() {
  return (
    <AuthGuard>
      <CoachView />
    </AuthGuard>
  );
}
