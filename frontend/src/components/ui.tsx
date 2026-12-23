import type { FeedbackItem } from '@/lib/types';

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? 'Progress'}
      className="h-2.5 w-full overflow-hidden rounded-full bg-brand-navy/10"
    >
      <div className="h-full rounded-full bg-leaf transition-all duration-300" style={{ width: `${v}%` }} />
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded-lg border border-brick/40 bg-brick-light px-3.5 py-2.5 text-sm font-semibold text-brick">
      {message}
    </p>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">{children}</main>;
}

export function FeedbackList({ items }: { items: FeedbackItem[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((f) => (
        <li
          key={f.id}
          className={`flex gap-3 rounded-lg border p-3.5 text-sm ${f.correct ? 'border-leaf/40 bg-leaf-light' : 'border-brick/40 bg-brick-light'}`}
        >
          <span aria-hidden className={`mt-0.5 font-black ${f.correct ? 'text-leaf' : 'text-brick'}`}>{f.correct ? '✓' : '✗'}</span>
          <div>
            <p className="font-bold">
              <span className="sr-only">{f.correct ? 'Correct: ' : 'Needs work: '}</span>
              {f.label}
            </p>
            <p className="text-ink-soft">{f.message}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export const taskLabel: Record<string, string> = {
  'code-fix': 'Code',
  spreadsheet: 'Spreadsheet',
  'fact-check': 'Evidence check',
  phishing: 'Security simulation',
};
