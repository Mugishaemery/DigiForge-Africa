'use client';
import { useDraft } from '@/lib/useDraft';
import type { MissionProps } from './types';

export default function CodeMission({ config, draftKey, disabled, submitLabel, onSubmit }: MissionProps) {
  const [code, setCode, clear] = useDraft<string>(draftKey, config.starterCode as string);

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const el = e.currentTarget;
    const { selectionStart: s, selectionEnd: end } = el;
    const next = `${code.slice(0, s)}  ${code.slice(end)}`;
    setCode(next);
    requestAnimationFrame(() => el.setSelectionRange(s + 2, s + 2));
  }

  return (
    <div className="space-y-3">
      <div className="rounded-md border-2 border-ink bg-white p-3 text-sm">
        <p className="mb-1 font-bold">Your code is checked with these tests:</p>
        <ul className="list-disc space-y-0.5 pl-5 font-mono text-xs text-ink-soft">
          {(config.visibleTests as string[]).map((t) => <li key={t}>{t}</li>)}
        </ul>
      </div>
      <label htmlFor="code-editor" className="label">JavaScript</label>
      <textarea
        id="code-editor"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={onKeyDown}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        rows={14}
        className="w-full rounded-md border-2 border-ink bg-ink p-4 font-mono text-sm leading-relaxed text-white focus:border-sun"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-primary" disabled={disabled || !code.trim()} onClick={() => onSubmit({ code })}>{submitLabel}</button>
        <button
          className="btn-ghost"
          disabled={disabled}
          onClick={() => {
            clear();
            setCode(config.starterCode as string);
          }}
        >
          Reset to starter code
        </button>
        <span className="text-xs text-ink-faint">Your work is saved on this device as you type.</span>
      </div>
    </div>
  );
}
