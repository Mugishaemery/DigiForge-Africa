'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PageShell } from '@/components/ui';
import { useVerifyQuery } from '@/store/api';

export default function VerifyPage() {
  const { code } = useParams<{ code: string }>();
  const { data, isLoading, isError } = useVerifyQuery(code);

  return (
    <PageShell>
      <div className="mx-auto max-w-lg">
        <h1 className="text-3xl font-extrabold">Skill verification</h1>
        {isLoading && <p className="mt-4 text-ink-soft">Checking...</p>}
        {isError && (
          <div role="alert" className="card-stamp mt-6 border-brick bg-brick-light">
            <p className="text-xl font-extrabold text-brick">Not found</p>
            <p className="mt-1 text-sm">No DigiForge skill record matches <span className="font-mono">{code}</span>. Check the code and try again.</p>
          </div>
        )}
        {data && (
          <div className="card-stamp mt-6 bg-leaf-light">
            <p className="text-sm font-bold text-leaf">✓ Verified DigiForge skill record</p>
            <h2 className="mt-2 text-2xl font-extrabold">{data.skill}</h2>
            <p className="text-ink-soft">{data.student} · {data.academy}</p>
            <p className="mt-3 text-sm">{data.evidence}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="font-bold text-ink-soft">Score</dt><dd className="text-2xl font-black">{data.score}%</dd></div>
              <div><dt className="font-bold text-ink-soft">Earned</dt><dd className="font-semibold">{new Date(data.achievedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</dd></div>
              <div className="col-span-2"><dt className="font-bold text-ink-soft">Mission</dt><dd className="font-semibold">{data.mission}</dd></div>
              <div className="col-span-2"><dt className="font-bold text-ink-soft">Code</dt><dd className="font-mono font-semibold">{data.verifyCode}</dd></div>
            </dl>
          </div>
        )}
        <p className="mt-6"><Link href="/" className="font-bold text-blueprint underline">About DigiForge Africa</Link></p>
      </div>
    </PageShell>
  );
}
