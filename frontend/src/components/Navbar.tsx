'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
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
  const [menuOpen, setMenuOpen] = useState(false);

  const onLogout = () => {
    setMenuOpen(false);
    dispatch(logout());
    dispatch(api.util.resetApiState());
    router.push('/');
  };

  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  return (
    <header className="sticky top-0 z-30 border-b border-brand-navy/15 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3" aria-label="Main">
        <Link href="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 text-lg font-extrabold">
          <span aria-hidden className="grid h-8 w-8 place-items-center rounded-md bg-ink text-sun">D</span>
          DigiForge <span className="font-medium text-ink-soft">Africa</span>
        </Link>

        <div className="hidden flex-1 items-center gap-x-5 text-sm font-semibold md:flex">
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

        <div className="flex items-center gap-2.5">
          <div className="inline-flex h-9 overflow-hidden rounded-md border border-brand-navy/25 bg-white text-xs font-extrabold" role="group" aria-label={t('common.language')}>
            {(['en', 'rw'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => dispatch(setLang(l))}
                aria-pressed={lang === l}
                className={`flex items-center justify-center px-3 transition ${lang === l ? 'bg-ink text-white' : 'text-ink hover:bg-blueprint-light'}`}
              >
                {l === 'en' ? 'EN' : 'RW'}
              </button>
            ))}
          </div>
          {hydrated && user ? (
            <>
              <div className="hidden h-9 items-center gap-2 rounded-md border border-ink/20 bg-paper px-2.5 sm:inline-flex">
                <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full bg-blueprint text-[11px] font-extrabold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="text-xs font-bold text-ink">{user.name.split(' ')[0]}</span>
              </div>
              <button onClick={onLogout} className="btn-ghost hidden h-9 !py-0 text-xs font-bold md:inline-flex">{t('nav.logout')}</button>
            </>
          ) : hydrated ? (
            <>
              <Link href="/login" className="btn-ghost hidden h-9 !py-0 text-xs font-bold md:inline-flex">{t('nav.login')}</Link>
              <Link href="/register" className="btn-primary h-9 !py-0 text-xs font-bold">{t('nav.register')}</Link>
            </>
          ) : null}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
            className="btn-ghost !px-2.5 !py-1.5 text-xs md:hidden"
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        {menuOpen && (
          <div className="flex w-full flex-col gap-2 border-t-2 border-ink/20 pt-3 text-sm font-bold md:hidden">
            {user && !isTeacher && (
              <>
                <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="py-1 hover:text-blueprint">{t('nav.dashboard')}</Link>
                <Link href="/academies/code" onClick={() => setMenuOpen(false)} className="py-1 hover:text-blueprint">{t('nav.academies')}</Link>
                <Link href="/passport" onClick={() => setMenuOpen(false)} className="py-1 hover:text-blueprint">{t('nav.passport')}</Link>
                <Link href="/coach" onClick={() => setMenuOpen(false)} className="py-1 hover:text-blueprint">{t('nav.coach')}</Link>
              </>
            )}
            {user && isTeacher && (
              <>
                <Link href="/teacher" onClick={() => setMenuOpen(false)} className="py-1 hover:text-blueprint">{t('nav.teacher')}</Link>
                <Link href="/academies/code" onClick={() => setMenuOpen(false)} className="py-1 hover:text-blueprint">{t('nav.academies')}</Link>
                <Link href="/coach" onClick={() => setMenuOpen(false)} className="py-1 hover:text-blueprint">{t('nav.coach')}</Link>
              </>
            )}
            {hydrated && user ? (
              <button type="button" onClick={onLogout} className="btn-ghost mt-1 w-full !py-1.5">{t('nav.logout')}</button>
            ) : hydrated ? (
              <Link href="/login" onClick={() => setMenuOpen(false)} className="btn-ghost mt-1 w-full !py-1.5">{t('nav.login')}</Link>
            ) : null}
          </div>
        )}
      </nav>
    </header>
  );
}
