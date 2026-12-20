'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import type { Role } from '@/lib/types';
import { useT } from '@/lib/i18n';
import { useAppSelector } from '@/store/hooks';

export default function AuthGuard({ roles, children }: { roles?: Role[]; children: React.ReactNode }) {
  const t = useT();
  const router = useRouter();
  const { token, user, hydrated } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (hydrated && !token) router.replace('/login');
  }, [hydrated, token, router]);

  if (!hydrated || !token || !user) {
    return <p className="mx-auto max-w-6xl px-4 py-10 text-ink-soft">{t('common.loading')}</p>;
  }
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold">This page is for teachers</h1>
        <p className="mt-2 text-ink-soft">Your account does not have access to it.</p>
      </div>
    );
  }
  return <>{children}</>;
}
