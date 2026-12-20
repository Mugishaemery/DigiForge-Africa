'use client';
import { useDraft } from '@/lib/useDraft';
import type { MissionProps } from './types';

interface State {
  verdict: '' | 'phishing' | 'legitimate';
  flagged: string[];
  action: string;
}

export default function PhishingMission({ config, draftKey, disabled, submitLabel, onSubmit }: MissionProps) {
  const [s, setS] = useDraft<State>(draftKey, { verdict: '', flagged: [], action: '' });
  const elements: { id: string; label: string; text: string }[] = config.elements;
  const actions: { id: string; label: string }[] = config.actions;
  const toggle = (id: string) =>
    setS({ ...s, flagged: s.flagged.includes(id) ? s.flagged.filter((x) => x !== id) : [...s.flagged, id] });
  const ready = s.verdict !== '' && s.action !== '';

  return (
    <div className="space-y-5">
      <div>
        <p className="label">1. Tap every suspicious part of this email</p>
        <div className="overflow-hidden rounded-lg border-2 border-ink bg-white">
          <div className="border-b-2 border-ink bg-blueprint-light px-3 py-1.5 text-xs font-bold text-ink-soft">Inbox (simulation: nothing here is clickable)</div>
          <ul>
            {elements.map((el) => {
              const on = s.flagged.includes(el.id);
              return (
                <li key={el.id} className="border-b border-ink/20 last:border-b-0">
                  <button
                    type="button"
                    onClick={() => toggle(el.id)}
                    aria-pressed={on}
                    className={`flex w-full items-start gap-3 px-3 py-3 text-left text-sm transition ${on ? 'bg-brick-light' : 'hover:bg-sun-light'}`}
                  >
                    <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border-2 text-xs font-black ${on ? 'border-brick bg-brick text-white' : 'border-ink/50'}`} aria-hidden>
                      {on ? '⚑' : ''}
                    </span>
                    <span>
                      <span className="block text-xs font-bold text-ink-faint">{el.label}</span>
                      <span className="break-words">{el.text}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="mt-1 text-xs text-ink-faint">{s.flagged.length} flagged</p>
      </div>

      <fieldset>
        <legend className="label">2. Is this message safe?</legend>
        <div className="flex flex-wrap gap-3">
          {(['phishing', 'legitimate'] as const).map((v) => (
            <label key={v} className={`flex cursor-pointer items-center gap-2 rounded-md border-2 px-3 py-2 text-sm font-semibold ${s.verdict === v ? 'border-blueprint bg-blueprint-light' : 'border-ink/40 bg-white'}`}>
              <input type="radio" name="verdict" checked={s.verdict === v} onChange={() => setS({ ...s, verdict: v })} />
              {v === 'phishing' ? 'It is phishing' : 'It looks legitimate'}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label">3. What would you do?</legend>
        <div className="space-y-2">
          {actions.map((a) => (
            <label key={a.id} className={`flex cursor-pointer items-center gap-2 rounded-md border-2 px-3 py-2 text-sm font-semibold ${s.action === a.id ? 'border-blueprint bg-blueprint-light' : 'border-ink/40 bg-white'}`}>
              <input type="radio" name="action" checked={s.action === a.id} onChange={() => setS({ ...s, action: a.id })} />
              {a.label}
            </label>
          ))}
        </div>
      </fieldset>

      <button className="btn-primary" disabled={disabled || !ready} onClick={() => onSubmit({ verdict: s.verdict, flagged: s.flagged, action: s.action })}>
        {submitLabel}
      </button>
    </div>
  );
}
