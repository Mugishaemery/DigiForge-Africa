'use client';
import Link from 'next/link';
import { useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import { ErrorBox, PageShell, ProgressBar } from '@/components/ui';
import { useLocalize, useT } from '@/lib/i18n';
import { errorMessage, useTeacherMissionsQuery, useTeacherStudentsQuery } from '@/store/api';
import { useAppSelector } from '@/store/hooks';

interface StudentDetail {
  student: { id: string; name: string; email: string };
  skills: { skill: string; score: number; verifyCode: string }[];
  attempts: { id: string; missionId: string; missionTitle: string; score: number; passed: boolean; createdAt: string; missed: string[] }[];
}

function TeacherView() {
  const token = useAppSelector((s) => s.auth.token);
  const t = useT();
  const loc = useLocalize();
  const students = useTeacherStudentsQuery();
  const missions = useTeacherMissionsQuery();
  const [selected, setSelected] = useState<StudentDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  async function inspectStudent(id: string) {
    if (selected?.student.id === id) { setSelected(null); return; }
    setLoadingDetail(true);
    try {
      const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const res = await fetch(`${base}/teacher/students/${id}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      if (res.ok) setSelected(await res.json());
    } finally { setLoadingDetail(false); }
  }

  async function sendGuidance(studentId: string, name: string, missionId: string, missionTitle: string, missed: string[]) {
    const firstName = name.split(' ')[0];
    const focus = missed[0] ? ` Focus on: ${missed[0]}.` : '';
    const message = `Hi ${firstName}, I reviewed your attempt on "${missionTitle}".${focus} Open the lesson hints and try again!`;
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    await fetch(`${base}/teacher/students/${studentId}/note`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ message, missionId }) });
    setCopiedId(missionTitle);
    setTimeout(() => setCopiedId(''), 2000);
  }
  return (
    <PageShell>
      <h1 className="text-3xl font-extrabold">{t('teacher.title')}</h1>
      <p className="mt-1 text-ink-soft">{t('teacher.sub')}</p>

      <section className="mt-8">
        <h2 className="text-xl font-extrabold">{t('teacher.missionPerf')}</h2>
        {missions.error && <div className="mt-3"><ErrorBox message={errorMessage(missions.error)} /></div>}
        {missions.data && (
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {missions.data.missions.map((m) => (
              <article key={m.id} className="card-stamp">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold">{loc(m.title)}</h3>
                    <p className="text-sm text-ink-soft">{m.skill}</p>
                  </div>
                  <Link href={`/missions/${m.id}`} className="btn-ghost shrink-0 !px-2.5 !py-1 text-xs">Preview</Link>
                </div>
                {m.attempts === 0 ? (
                  <p className="mt-3 text-sm text-ink-soft">No attempts yet.</p>
                ) : (
                  <>
                    <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
                      <div><dt className="text-ink-soft">{t('teacher.students')}</dt><dd className="text-xl font-black">{m.students}</dd></div>
                      <div><dt className="text-ink-soft">Avg score</dt><dd className="text-xl font-black">{m.avgScore}%</dd></div>
                      <div><dt className="text-ink-soft">Pass rate</dt><dd className="text-xl font-black">{m.passRate}%</dd></div>
                    </dl>
                    {m.commonMisses.length > 0 && (
                      <div className="mt-3 border-t-2 border-dashed border-ink/30 pt-3">
                        <p className="text-sm font-bold">Most missed</p>
                        <ul className="mt-1 list-disc pl-5 text-sm text-ink-soft">
                          {m.commonMisses.map((c) => <li key={c.label}>{c.label} ({c.misses}×)</li>)}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold">Students</h2>
        <p className="text-sm text-ink-soft">{t('teacher.studentsSub')}</p>
        {students.error && <div className="mt-3"><ErrorBox message={errorMessage(students.error)} /></div>}
        {students.data && (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse border-2 border-ink bg-white text-left text-sm">
              <thead className="bg-blueprint-light">
                <tr>
                  <th className="border border-ink/40 p-2">Student</th>
                  <th className="border border-ink/40 p-2">Skills earned</th>
                  <th className="border border-ink/40 p-2">Avg score</th>
                  <th className="border border-ink/40 p-2">Attempts</th>
                  <th className="border border-ink/40 p-2">Completion</th>
                  <th className="border border-ink/40 p-2">Support</th>
                </tr>
              </thead>
              <tbody>
                {students.data.students.map((s) => (
                  <tr key={s.id} className={selected?.student.id === s.id ? 'bg-sun-light/50' : ''}>
                    <td className="border border-ink/40 p-2"><span className="font-bold">{s.name}</span><br /><span className="text-xs text-ink-faint">{s.email}</span></td>
                    <td className="border border-ink/40 p-2">{s.skills}/{students.data!.totalMissions}</td>
                    <td className="border border-ink/40 p-2">{s.avgScore === null ? '–' : `${s.avgScore}%`}</td>
                    <td className="border border-ink/40 p-2">{s.attempts}</td>
                    <td className="w-40 border border-ink/40 p-2"><ProgressBar value={s.completion} label={`${s.name} completion`} /></td>
                    <td className="border border-ink/40 p-2">
                      <button type="button" onClick={() => inspectStudent(s.id)} className="btn-ghost !px-2.5 !py-1 text-xs">
                        {selected?.student.id === s.id ? t('teacher.close') : t('teacher.inspect')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {loadingDetail && <p className="mt-4 text-sm text-ink-soft">Loading student progress...</p>}
        {selected && (
          <div className="card-stamp mt-6 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xl font-extrabold">{selected.student.name} — Learning Support</h3>
                <p className="text-sm text-ink-soft">{selected.student.email} · {selected.skills.length} verified skills</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="btn-ghost !py-1 text-xs">Close</button>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="font-bold">Recent mission attempts</h4>
                <ul className="mt-2 space-y-2 text-sm">
                  {selected.attempts.map((a) => (
                    <li key={a.id} className="rounded-md border border-ink/30 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold">{a.missionTitle}</span>
                        <span className={`font-bold ${a.passed ? 'text-leaf' : 'text-brick'}`}>{a.score}%</span>
                      </div>
                      {a.missed.length > 0 && (
                        <ul className="mt-1 list-disc pl-4 text-xs text-ink-soft">
                          {a.missed.slice(0, 2).map((m, idx) => <li key={idx}>{m}</li>)}
                        </ul>
                      )}
                      {!a.passed && (
                        <button type="button" onClick={() => sendGuidance(selected.student.id, selected.student.name, a.missionId, a.missionTitle, a.missed)} className="btn-primary mt-2 !px-2.5 !py-1 text-xs">
                          {copiedId === a.missionTitle ? t('teacher.sentNote') : t('teacher.sendNote')}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-bold">Verified Skills Passport</h4>
                <ul className="mt-2 space-y-2 text-sm">
                  {selected.skills.map((sk) => (
                    <li key={sk.verifyCode} className="flex items-center justify-between rounded-md border border-ink/30 p-2.5">
                      <span className="font-semibold">{sk.skill} ({sk.score}%)</span>
                      <Link href={`/verify/${sk.verifyCode}`} className="text-xs font-bold text-blueprint underline">Verify</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>
    </PageShell>
  );
}

export default function TeacherPage() {
  return (
    <AuthGuard roles={['teacher', 'admin']}>
      <TeacherView />
    </AuthGuard>
  );
}
