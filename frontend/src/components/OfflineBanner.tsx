'use client';
import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import { flushSubmissionQueue, getQueuedSubmissions } from '@/lib/offlineQueue';
import { api } from '@/store/api';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function OfflineBanner() {
  const t = useT();
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);
  const [offline, setOffline] = useState(false);
  const [queuedCount, setQueuedCount] = useState(0);
  const [syncedNotice, setSyncedNotice] = useState('');

  useEffect(() => {
    const refreshQueue = () => setQueuedCount(getQueuedSubmissions().length);
    const syncNow = async () => {
      const isOff = !navigator.onLine;
      setOffline(isOff);
      refreshQueue();
      if (!isOff && token) {
        const count = await flushSubmissionQueue(token);
        if (count > 0) {
          dispatch(api.util.invalidateTags(['Progress', 'Mission', 'Passport', 'Academy']));
          setSyncedNotice(`Back online: synced ${count} offline mission submission${count > 1 ? 's' : ''}.`);
          setTimeout(() => setSyncedNotice(''), 5000);
        }
      }
    };

    syncNow();
    window.addEventListener('online', syncNow);
    window.addEventListener('offline', syncNow);
    window.addEventListener('df-queue-changed', refreshQueue);
    return () => {
      window.removeEventListener('online', syncNow);
      window.removeEventListener('offline', syncNow);
      window.removeEventListener('df-queue-changed', refreshQueue);
    };
  }, [token, dispatch]);

  if (syncedNotice) {
    return (
      <div role="status" className="bg-leaf px-4 py-2 text-center text-sm font-bold text-white">
        {syncedNotice}
      </div>
    );
  }
  if (!offline && queuedCount === 0) return null;
  return (
    <div role="status" className="bg-sun px-4 py-2 text-center text-sm font-bold text-ink">
      {offline ? t('offline') : 'Connection restored.'}
      {queuedCount > 0 ? ` (${queuedCount} submission${queuedCount > 1 ? 's' : ''} queued to sync)` : ''}
    </div>
  );
}
