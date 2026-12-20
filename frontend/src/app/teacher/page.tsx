'use client';
import AuthGuard from '@/components/AuthGuard';
import { ErrorBox, PageShell, ProgressBar } from '@/components/ui';
import { errorMessage, useTeacherMissionsQuery, useTeacherStudentsQuery } from '@/store/api';

function TeacherView() {
  const students = useTeacherStudentsQuery();
  const missions = useTeacherMissionsQuery();

  return (
    <PageShell>
      <h1 className="text-3xl font-extrabold">Teacher dashboard</h1>
      <p className="mt-1 text-ink-soft">See who needs support and which parts of each mission students miss most.</p>

      <section className="mt-8">
        <h2 className="text-xl font-extrabold">Mission performance</h2>
        {missions.error && <div className="mt-3"><ErrorBox message={errorMessage(missions.error)} /></div>}
        {missions.data && (
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {missions.data.missions.map((m) => (
              <article key={m.id} className="card-stamp">
                <h3 className="text-lg font-extrabold">{m.title}</h3>
                <p className="text-sm text-ink-soft">{m.skill}</p>
                {m.attempts === 0 ? (
                  <p className="mt-3 text-sm text-ink-soft">No attempts yet.</p>
                ) : (
                  <>
                    <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
                      <div><dt className="text-ink-soft">Students</dt><dd className="text-xl font-black">{m.students}</dd></div>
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
        {students.error && <div className="mt-3"><ErrorBox message={errorMessage(students.error)} /></div>}
        {students.data && (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse border-2 border-ink bg-white text-left text-sm">
              <thead className="bg-blueprint-light">
                <tr>
                  <th className="border border-ink/40 p-2">Student</th>
                  <th className="border border-ink/40 p-2">Skills earned</th>
                  <th className="border border-ink/40 p-2">Avg score</th>
                  <th className="border border-ink/40 p-2">Attempts</th>
                  <th className="border border-ink/40 p-2">Completion</th>
                  <th className="border border-ink/40 p-2">Last active</th>
                </tr>
              </thead>
              <tbody>
                {students.data.students.length === 0 && (
                  <tr><td colSpan={6} className="p-4 text-ink-soft">No students have registered yet.</td></tr>
                )}
                {students.data.students.map((s) => (
                  <tr key={s.id}>
                    <td className="border border-ink/40 p-2"><span className="font-bold">{s.name}</span><br /><span className="text-xs text-ink-faint">{s.email}</span></td>
                    <td className="border border-ink/40 p-2">{s.skills}/{students.data!.totalMissions}</td>
                    <td className="border border-ink/40 p-2">{s.avgScore === null ? '–' : `${s.avgScore}%`}</td>
                    <td className="border border-ink/40 p-2">{s.attempts}</td>
                    <td className="w-40 border border-ink/40 p-2"><ProgressBar value={s.completion} label={`${s.name} completion`} /></td>
                    <td className="border border-ink/40 p-2">{s.lastActive ? new Date(s.lastActive).toLocaleDateString('en-GB') : 'Never'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
