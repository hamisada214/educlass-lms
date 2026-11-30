import React, { useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import api from '../../services/api';
import { Submission } from '../../types';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { SubmissionStatusBadge } from '../../components/ui/StatusBadge';

export const StudentGradesPage: React.FC = () => {
  const [grades, setGrades] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/my-grades').then((res) => setGrades(res.data.data || [])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Riwayat Penilaian</h1>
        <p className="text-sm text-slate-500">Lihat seluruh nilai tugas dan komentar feedback dari pengajar.</p>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : grades.length === 0 ? (
        <EmptyState icon={Award} title="Belum ada riwayat tugas" description="Tugas yang Anda kumpulkan dan dinilai akan tampil di halaman ini." />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60">
                <tr>
                  <th className="px-5 py-3.5">Tugas & Kelas</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Nilai</th>
                  <th className="px-5 py-3.5">Feedback Pengajar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {grades.map((g) => (
                  <tr key={g.id}>
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">{g.assignment?.title}</p>
                      <p className="text-xs text-slate-500">{g.assignment?.course?.title}</p>
                    </td>
                    <td className="px-5 py-4">
                      <SubmissionStatusBadge status={g.status} />
                    </td>
                    <td className="px-5 py-4 font-extrabold text-indigo-600 dark:text-indigo-400">
                      {g.score !== null && g.score !== undefined ? `${g.score} / ${g.assignment?.max_score ?? 100}` : '-'}
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {g.feedback || <span className="text-slate-400 italic">Belum ada catatan</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
