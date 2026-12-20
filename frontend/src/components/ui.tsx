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
      className="h-3 w-full overflow-hidden rounded-full border-2 border-ink bg-white"
    >
      <div className="h-full bg-leaf" style={{ width: `${v}%` }} />
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded-md border-2 border-brick bg-brick-light px-3 py-2 text-sm font-semibold text-brick">
      {message}
    </p>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>;
}

export function FeedbackList({ items }: { items: FeedbackItem[] }) {
  return (
    <ul className="space-y-2">
      {items.map((f) => (
        <li
          key={f.id}
          className={`flex gap-3 rounded-md border-2 p-3 text-sm ${f.correct ? 'border-leaf bg-leaf-light' : 'border-brick bg-brick-light'}`}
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
