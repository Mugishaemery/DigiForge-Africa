import type { LessonBlock } from '@/lib/types';

export default function LessonBlocks({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <div className="space-y-4 leading-relaxed">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'h':
            return <h3 key={i} className="pt-2 text-xl font-extrabold">{b.text}</h3>;
          case 'ul':
            return (
              <ul key={i} className="list-disc space-y-2 pl-6">
                {b.items?.map((it, j) => <li key={j}>{it}</li>)}
              </ul>
            );
          case 'tip':
            return <p key={i} className="rounded-md border-2 border-sun-dark bg-sun-light p-3 text-sm font-semibold">{b.text}</p>;
          case 'code':
            return <pre key={i} className="overflow-x-auto rounded-md border-2 border-ink bg-ink p-4 font-mono text-sm text-white">{b.text}</pre>;
          default:
            return <p key={i}>{b.text}</p>;
        }
      })}
    </div>
  );
}
