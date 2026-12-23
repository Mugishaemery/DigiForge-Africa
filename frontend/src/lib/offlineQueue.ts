export interface QueuedSubmission {
  id: string;
  missionId: string;
  missionTitle: string;
  answer: unknown;
  queuedAt: string;
}

const QUEUE_KEY = 'df_offline_queue';

export function getQueuedSubmissions(): QueuedSubmission[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function enqueueSubmission(item: Omit<QueuedSubmission, 'id' | 'queuedAt'>) {
  const list = getQueuedSubmissions().filter((x) => x.missionId !== item.missionId);
  list.push({ ...item, id: `${item.missionId}_${Date.now()}`, queuedAt: new Date().toISOString() });
  localStorage.setItem(QUEUE_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event('df-queue-changed'));
}

export async function flushSubmissionQueue(token: string | null): Promise<number> {
  if (typeof window === 'undefined' || !navigator.onLine || !token) return 0;
  const queue = getQueuedSubmissions();
  if (!queue.length) return 0;

  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  const remaining: QueuedSubmission[] = [];
  let synced = 0;

  for (const item of queue) {
    try {
      const res = await fetch(`${base}/missions/${item.missionId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ answer: item.answer }),
      });
      if (res.ok || (res.status >= 400 && res.status < 500)) {
        synced++;
      } else {
        remaining.push(item);
      }
    } catch {
      remaining.push(item);
    }
  }

  localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
  window.dispatchEvent(new Event('df-queue-changed'));
  return synced;
}
