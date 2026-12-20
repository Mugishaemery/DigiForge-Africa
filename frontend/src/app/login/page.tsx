'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ErrorBox } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { errorMessage, useLoginMutation } from '@/store/api';
import { setCredentials } from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function LoginPage() {
  const t = useT();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { token, user, hydrated } = useAppSelector((s) => s.auth);
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (hydrated && token && user) router.replace(user.role === 'student' ? '/dashboard' : '/teacher');
  }, [hydrated, token, user, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const res = await login({ email, password }).unwrap();
      dispatch(setCredentials(res));
      router.push(res.user.role === 'student' ? '/dashboard' : '/teacher');
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl font-extrabold">{t('auth.login')}</h1>
      <form onSubmit={onSubmit} className="card-stamp mt-6 space-y-4">
        {error && <ErrorBox message={error} />}
        <div>
          <label className="label" htmlFor="email">{t('auth.email')}</label>
          <input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="password">{t('auth.password')}</label>
          <input id="password" type="password" required autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className="btn-primary w-full" disabled={isLoading}>{isLoading ? t('common.loading') : t('auth.login')}</button>
      </form>
      <p className="mt-4 text-sm text-ink-soft">
        {t('auth.noAccount')} <Link href="/register" className="font-bold text-blueprint underline">{t('auth.register')}</Link>
      </p>
    </main>
  );
}
