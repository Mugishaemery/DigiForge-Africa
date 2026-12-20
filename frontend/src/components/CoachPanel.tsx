'use client';
import { useEffect, useRef, useState } from 'react';
import { useT } from '@/lib/i18n';
import { errorMessage, useCoachMutation } from '@/store/api';
import { useAppSelector } from '@/store/hooks';
import { ErrorBox } from './ui';

interface Msg {
  from: 'me' | 'coach';
  text: string;
  label?: string;
}

export default function CoachPanel({ missionId, lessonId, canExplainMistakes = false }: { missionId?: string; lessonId?: string; canExplainMistakes?: boolean }) {
  const t = useT();
  const lang = useAppSelector((s) => s.ui.lang);
  const [coach, { isLoading }] = useCoachMutation();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [messages, isLoading]);

  async function ask(message: string, level: number) {
    const clean = message.trim();
    if (!clean || isLoading) return;
    setError('');
    setMessages((m) => [...m, { from: 'me', text: clean }]);
    try {
      const r = await coach({ message: clean, missionId, lessonId, hintLevel: Math.max(1, level), language: lang }).unwrap();
      setMessages((m) => [...m, { from: 'coach', text: r.reply, label: r.label }]);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  function askHint() {
    const next = Math.min(hintLevel + 1, 3);
    setHintLevel(next);
    ask('I am stuck. Can I get a hint?', next);
  }

  return (
    <section className="card-stamp flex h-full flex-col" aria-label={t('coach.title')}>
      <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold">
        <span aria-hidden className="grid h-7 w-7 place-items-center rounded bg-blueprint text-sm text-white">F</span>
        {t('coach.title')}
      </h2>

      <div className="mb-3 max-h-72 min-h-[120px] flex-1 space-y-3 overflow-y-auto" aria-live="polite">
        {messages.length === 0 && (
          <p className="text-sm text-ink-soft">
            I give hints and explain ideas, but I will not hand you the answer. Ask me anything about this {missionId ? 'mission' : 'lesson'}.
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.from === 'me' ? 'text-right' : ''}>
            <p className={`inline-block max-w-[92%] whitespace-pre-line rounded-lg border-2 px-3 py-2 text-left text-sm ${m.from === 'me' ? 'border-ink bg-sun-light' : 'border-blueprint bg-blueprint-light'}`}>
              {m.text}
            </p>
            {m.label && <p className="mt-1 text-xs font-semibold text-ink-faint">{m.label}</p>}
          </div>
        ))}
        {isLoading && <p className="text-sm text-ink-soft">{t('common.loading')}</p>}
        <div ref={endRef} />
      </div>

      {error && <div className="mb-2"><ErrorBox message={error} /></div>}

      <div className="mb-2 flex flex-wrap gap-2">
        {missionId && (
          <button className="btn-ghost !py-1 text-xs" onClick={askHint} disabled={isLoading}>
            {t('coach.hint')} {hintLevel > 0 ? `(${hintLevel}/3)` : ''}
          </button>
        )}
        {missionId && canExplainMistakes && (
          <button className="btn-ghost !py-1 text-xs" onClick={() => ask('Why was my last attempt wrong?', Math.max(hintLevel, 1))} disabled={isLoading}>
            {t('coach.why')}
          </button>
        )}
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const v = text;
          setText('');
          ask(v, Math.max(hintLevel, 1));
        }}
      >
        <label htmlFor="coach-input" className="sr-only">{t('coach.placeholder')}</label>
        <input id="coach-input" className="input" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder={t('coach.placeholder')} />
        <button className="btn-dark" disabled={isLoading || !text.trim()}>{t('coach.send')}</button>
      </form>
    </section>
  );
}
