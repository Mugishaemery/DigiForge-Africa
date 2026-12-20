'use client';
import { useEffect } from 'react';
import { Provider } from 'react-redux';
import type { AuthResponse, Lang } from '@/lib/types';
import { store } from '@/store';
import { hydrate } from '@/store/authSlice';
import { setLang } from '@/store/uiSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

const AUTH_KEY = 'df_auth';
const LANG_KEY = 'df_lang';

function Bootstrap({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const { token, user, hydrated } = useAppSelector((s) => s.auth);
  const lang = useAppSelector((s) => s.ui.lang);

  // Restore session and language once in the browser.
  useEffect(() => {
    let auth: AuthResponse | null = null;
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (raw) auth = JSON.parse(raw) as AuthResponse;
      const savedLang = localStorage.getItem(LANG_KEY) as Lang | null;
      if (savedLang === 'en' || savedLang === 'rw') dispatch(setLang(savedLang));
    } catch {
      auth = null;
    }
    dispatch(hydrate(auth && auth.token && auth.user ? auth : null));
  }, [dispatch]);

  // Persist session.
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (token && user) localStorage.setItem(AUTH_KEY, JSON.stringify({ token, user }));
      else {
        localStorage.removeItem(AUTH_KEY);
        if ('caches' in window) caches.delete('digiforge-v1'); // forget cached private data on logout
      }
    } catch {
      /* ignore */
    }
  }, [token, user, hydrated]);

  // Persist language and set the <html lang>.
  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = lang === 'rw' ? 'rw' : 'en';
  }, [lang]);

  // Offline support: register the service worker in production builds.
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
  }, []);

  return <>{children}</>;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <Bootstrap>{children}</Bootstrap>
    </Provider>
  );
}
