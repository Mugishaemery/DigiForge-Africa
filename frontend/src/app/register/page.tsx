'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ErrorBox } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { errorMessage, useRegisterMutation } from '@/store/api';
import { setCredentials } from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function RegisterPage() {
  const t = useT();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const lang = useAppSelector((s) => s.ui.lang);
  const [register, { isLoading }] = useRegisterMutation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [isTeacher, setIsTeacher] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const res = await register({
        ...form,
        preferredLanguage: lang,
        role: isTeacher ? 'teacher' : 'student',
        inviteCode: isTeacher ? inviteCode : undefined,
      }).unwrap();
      dispatch(setCredentials(res));
      router.push(res.user.role === 'student' ? '/dashboard' : '/teacher');
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl font-extrabold">{t('auth.register')}</h1>
      <form onSubmit={onSubmit} className="card-stamp mt-6 space-y-4">
        {error && <ErrorBox message={error} />}
        <div>
          <label className="label" htmlFor="name">{t('auth.name')}</label>
          <input id="name" required minLength={2} autoComplete="name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="email">{t('auth.email')}</label>
          <input id="email" type="email" required autoComplete="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="password">{t('auth.password')}</label>
          <input id="password" type="password" required minLength={8} autoComplete="new-password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <p className="mt-1 text-xs text-ink-faint">At least 8 characters.</p>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={isTeacher} onChange={(e) => setIsTeacher(e.target.checked)} />
          I am a teacher
        </label>
        {isTeacher && (
          <div>
            <label className="label" htmlFor="invite">Teacher invite code</label>
            <input id="invite" className="input" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} required />
          </div>
        )}
        <button className="btn-primary w-full" disabled={isLoading}>{isLoading ? t('common.loading') : t('auth.register')}</button>
      </form>
      <p className="mt-4 text-sm text-ink-soft">
        {t('auth.haveAccount')} <Link href="/login" className="font-bold text-blueprint underline">{t('auth.login')}</Link>
      </p>
    </main>
  );
}
