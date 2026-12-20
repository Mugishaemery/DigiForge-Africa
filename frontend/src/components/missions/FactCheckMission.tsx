'use client';
import { useDraft } from '@/lib/useDraft';
import type { MissionProps } from './types';

type Answers = Record<string, { verdict: string; source: string }>;

export default function FactCheckMission({ config, draftKey, disabled, submitLabel, onSubmit }: MissionProps) {
  const [answers, setAnswers] = useDraft<Answers>(draftKey, {});
  const claims: { id: string; text: string }[] = config.claims;
  const sources: { id: string; title: string; excerpt: string }[] = config.sources;
  const verdicts: { id: string; label: string }[] = config.verdicts;

  const set = (id: string, patch: Partial<{ verdict: string; source: string }>) => {
    const current = answers[id] ?? { verdict: '', source: '' };
    setAnswers({ ...answers, [id]: { ...current, ...patch } });
  };
  const ready = claims.every((c) => answers[c.id]?.verdict && answers[c.id]?.source);

  return (
    <div className="space-y-5">
      <section aria-label="Sources" className="space-y-2">
        <h3 className="label">Sources</h3>
        {sources.map((s, i) => (
          <div key={s.id} className="rounded-md border-2 border-ink bg-white p-3 text-sm">
            <p className="font-bold">Source {i + 1}: {s.title}</p>
            <p className="text-ink-soft">{s.excerpt}</p>
          </div>
        ))}
      </section>

      <section aria-label="AI claims" className="space-y-4">
        <h3 className="label">AI-generated claims</h3>
        {claims.map((c, i) => (
          <fieldset key={c.id} className="rounded-md border-2 border-blueprint bg-blueprint-light/50 p-3">
            <legend className="px-1 text-sm font-bold">Claim {i + 1}</legend>
            <p className="mb-3 text-sm">&ldquo;{c.text}&rdquo;</p>
            <div className="mb-3 flex flex-wrap gap-2">
              {verdicts.map((v) => (
                <label key={v.id} className={`cursor-pointer rounded-md border-2 px-3 py-1.5 text-sm font-semibold ${answers[c.id]?.verdict === v.id ? 'border-ink bg-sun' : 'border-ink/40 bg-white'}`}>
                  <input type="radio" className="sr-only" name={`v-${c.id}`} checked={answers[c.id]?.verdict === v.id} onChange={() => set(c.id, { verdict: v.id })} />
                  {v.label}
                </label>
              ))}
            </div>
            <label htmlFor={`src-${c.id}`} className="label">Evidence</label>
            <select id={`src-${c.id}`} className="input" value={answers[c.id]?.source ?? ''} onChange={(e) => set(c.id, { source: e.target.value })}>
              <option value="" disabled>Choose the source that proves it</option>
              {sources.map((s, j) => <option key={s.id} value={s.id}>Source {j + 1}: {s.title}</option>)}
              <option value="none">None of the sources</option>
            </select>
          </fieldset>
        ))}
      </section>

      <button className="btn-primary" disabled={disabled || !ready} onClick={() => onSubmit({ claims: answers })}>{submitLabel}</button>
      {!ready && <p className="text-xs text-ink-faint">Choose a verdict and evidence for all {claims.length} claims.</p>}
    </div>
  );
}
