'use client';
import { useDraft } from '@/lib/useDraft';
import type { MissionProps } from './types';

export default function SpreadsheetMission({ config, draftKey, disabled, submitLabel, onSubmit }: MissionProps) {
  const inputs: { cell: string; label: string }[] = config.inputs;
  const [values, setValues] = useDraft<Record<string, string>>(draftKey, {});
  const editable = new Map(inputs.map((i) => [i.cell, i.label]));
  const columns: string[] = config.columns;
  const rows = Array.from({ length: config.rows as number }, (_, i) => i + 1);
  const filled = inputs.every((i) => (values[i.cell] ?? '').trim() !== '');

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-soft">
        Type formulas in the yellow cells. Start with <code className="rounded bg-blueprint-light px-1 font-mono">=</code>, for example <code className="rounded bg-blueprint-light px-1 font-mono">=SUM(B2:B3)</code>. You can use SUM, AVERAGE, MIN, MAX and + - * /.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] border-collapse border-2 border-ink bg-white text-sm">
          <thead>
            <tr className="bg-blueprint-light">
              <th className="w-10 border border-ink/40 p-1.5" aria-label="Row" />
              {columns.map((c) => <th key={c} className="border border-ink/40 p-1.5 font-mono">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r}>
                <th scope="row" className="border border-ink/40 bg-blueprint-light p-1.5 font-mono text-xs">{r}</th>
                {columns.map((c) => {
                  const ref = `${c}${r}`;
                  if (editable.has(ref)) {
                    return (
                      <td key={ref} className="border border-ink/40 bg-sun-light p-0">
                        <label className="sr-only" htmlFor={`cell-${ref}`}>{editable.get(ref)} ({ref})</label>
                        <input
                          id={`cell-${ref}`}
                          value={values[ref] ?? ''}
                          onChange={(e) => setValues({ ...values, [ref]: e.target.value })}
                          placeholder="= ..."
                          autoComplete="off"
                          spellCheck={false}
                          className="w-full bg-transparent px-2 py-2 font-mono text-sm placeholder:text-ink-faint focus:bg-white"
                        />
                      </td>
                    );
                  }
                  const v = config.cells[ref];
                  return (
                    <td key={ref} className={`border border-ink/40 p-2 ${typeof v === 'number' ? 'text-right font-mono' : 'font-semibold'}`}>
                      {typeof v === 'number' ? v.toLocaleString('en-US') : v ?? ''}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-primary" disabled={disabled || !filled} onClick={() => onSubmit({ inputs: values })}>{submitLabel}</button>
        {!filled && <span className="text-xs text-ink-faint">Fill all three yellow cells to submit.</span>}
      </div>
    </div>
  );
}
