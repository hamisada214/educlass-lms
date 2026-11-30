import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileText, GraduationCap, Users, Activity } from 'lucide-react';
import api from '../../services/api';
import { ActivityLog, Course, User } from '../../types';
import { StatCard } from '../../components/ui/StatCard';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { RoleBadge } from '../../components/ui/StatusBadge';

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<{
    stats: { total_teachers: number; total_students: number; total_courses: number; total_materials: number };
    recent_users: User[];
    recent_courses: Course[];
    recent_activities: ActivityLog[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/admin')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Dashboard Administrator</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Ringkasan statistik pengguna, kelas, materi, dan aktivitas sistem secara real-time.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Pengajar" value={data.stats.total_teachers} icon={GraduationCap} color="indigo" />
        <StatCard label="Total Siswa" value={data.stats.total_students} icon={Users} color="emerald" />
        <StatCard label="Total Kelas" value={data.stats.total_courses} icon={BookOpen} color="blue" />
        <StatCard label="Total Materi" value={data.stats.total_materials} icon={FileText} color="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Users */}
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Pengguna Terbaru</h2>
            <Link to="/admin/users" className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Kelola Semua
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 text-xs uppercase text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="pb-3 font-semibold">Nama</th>
                  <th className="pb-3 font-semibold">Role</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.recent_users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3">
                      <p className="font-semibold text-slate-900 dark:text-white">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="py-3">
                      <RoleBadge role={u.role} />
                    </td>
                    <td className="py-3">
                      <span className={`text-xs font-semibold ${u.is_active ? 'text-emerald-600' : 'text-red-500'}`}>
                        {u.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Courses */}
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Kelas Terbaru</h2>
            <Link to="/admin/courses" className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Lihat Semua
            </Link>
          </div>
          <div className="space-y-3">
            {data.recent_courses.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 p-3.5 dark:border-slate-800"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900 dark:text-white">{c.title}</p>
                  <p className="text-xs text-slate-500">
                    {c.teacher?.name} • Kode: <span className="font-mono font-bold">{c.course_code}</span>
                  </p>
                </div>
                <span className="ml-3 shrink-0 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {c.enrollments_count ?? 0} siswa
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Activity className="h-5 w-5 text-indigo-600" />
            Aktivitas Pembelajaran Terbaru
          </h2>
          <Link to="/admin/activities" className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
            Lihat Semua Log
          </Link>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {data.recent_activities.map((log) => (
            <div key={log.id} className="flex items-center justify-between py-3 text-sm">
              <p className="text-slate-700 dark:text-slate-300">{log.description}</p>
              <span className="ml-4 shrink-0 text-xs text-slate-400">
                {new Date(log.created_at).toLocaleString('id-ID')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
