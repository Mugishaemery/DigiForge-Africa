'use client';
import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';

export default function OfflineBanner() {
  const t = useT();
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  if (!offline) return null;
  return (
    <div role="status" className="bg-sun px-4 py-2 text-center text-sm font-bold text-ink">
      {t('offline')}
    </div>
  );
}
