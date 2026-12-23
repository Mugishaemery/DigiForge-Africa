'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/store/api';
import { logout } from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setLang } from '@/store/uiSlice';
import { useT } from '@/lib/i18n';

export default function Navbar() {
  const t = useT();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, hydrated } = useAppSelector((s) => s.auth);
  const lang = useAppSelector((s) => s.ui.lang);

  const onLogout = () => {
    dispatch(logout());
    dispatch(api.util.resetApiState());
    router.push('/');
  };

  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3" aria-label="Main">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold">
          <span aria-hidden className="grid h-8 w-8 place-items-center rounded-md bg-ink text-sun">D</span>
          DigiForge <span className="font-medium text-ink-soft">Africa</span>
        </Link>

        <div className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold">
          {user && !isTeacher && (
            <>
              <Link href="/dashboard" className="hover:text-blueprint">{t('nav.dashboard')}</Link>
              <Link href="/academies/code" className="hover:text-blueprint">{t('nav.academies')}</Link>
              <Link href="/passport" className="hover:text-blueprint">{t('nav.passport')}</Link>
              <Link href="/coach" className="hover:text-blueprint">{t('nav.coach')}</Link>
            </>
          )}
          {user && isTeacher && (
            <>
              <Link href="/teacher" className="hover:text-blueprint">{t('nav.teacher')}</Link>
              <Link href="/academies/code" className="hover:text-blueprint">{t('nav.academies')}</Link>
              <Link href="/coach" className="hover:text-blueprint">{t('nav.coach')}</Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex overflow-hidden rounded-md border-2 border-ink text-xs font-bold" role="group" aria-label={t('common.language')}>
            {(['en', 'rw'] as const).map((l) => (
              <button
                key={l}
                onClick={() => dispatch(setLang(l))}
                aria-pressed={lang === l}
                className={`px-2.5 py-1.5 ${lang === l ? 'bg-ink text-white' : 'bg-white hover:bg-blueprint-light'}`}
              >
                {l === 'en' ? 'EN' : 'RW'}
              </button>
            ))}
          </div>
          {hydrated && user ? (
            <>
              <span className="hidden text-sm font-semibold text-ink-soft sm:inline">{user.name.split(' ')[0]}</span>
              <button onClick={onLogout} className="btn-ghost !py-1.5">{t('nav.logout')}</button>
            </>
          ) : hydrated ? (
            <>
              <Link href="/login" className="btn-ghost !py-1.5">{t('nav.login')}</Link>
              <Link href="/register" className="btn-primary !py-1.5">{t('nav.register')}</Link>
            </>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
