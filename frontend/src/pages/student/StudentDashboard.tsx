import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, Calendar, Clock, FileText, PlayCircle, Plus } from 'lucide-react';
import api from '../../services/api';
import { Course, Material } from '../../types';
import { StatCard } from '../../components/ui/StatCard';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';

export const StudentDashboard: React.FC = () => {
  const [data, setData] = useState<{
    student_name: string;
    stats: { enrolled_courses: number; unsubmitted_assignments: number; graded_assignments: number };
    courses: Course[];
    recent_materials: Material[];
    upcoming_deadlines: Array<{
      id: number;
      course_id: number;
      course_title: string;
      title: string;
      due_date: string;
    }>;
    continue_learning: Material | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/student').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Halo, {data.student_name} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau progres kelas, lanjutkan materi, dan selesaikan tugas tepat waktu.
          </p>
        </div>
        <Link to="/student/courses?join=1" className="btn-primary">
          <Plus className="h-4 w-4" /> Gabung Kelas
        </Link>
      </div>

      {/* Continue Learning Banner */}
      {data.continue_learning && (
        <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 p-6 text-white shadow-md">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                <PlayCircle className="h-3.5 w-3.5" /> Continue Learning
              </span>
              <h2 className="mt-2 text-xl font-extrabold">{data.continue_learning.title}</h2>
              <p className="mt-1 text-sm text-indigo-100">
                Kelas: {data.continue_learning.course?.title}
              </p>
            </div>
            <Link
              to={`/student/courses/${data.continue_learning.course_id}`}
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
            >
              Lanjutkan Belajar
            </Link>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard label="Kelas Diikuti" value={data.stats.enrolled_courses} icon={BookOpen} color="indigo" />
        <StatCard label="Tugas Belum Dikumpulkan" value={data.stats.unsubmitted_assignments} icon={Clock} color="amber" />
        <StatCard label="Tugas Sudah Dinilai" value={data.stats.graded_assignments} icon={Award} color="emerald" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Enrolled Courses */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Kelas Anda</h2>
            <Link to="/student/courses" className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Lihat Semua
            </Link>
          </div>
          {data.courses.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="Belum bergabung dengan kelas"
              description="Minta kode kelas kepada pengajar Anda untuk bergabung."
              action={
                <Link to="/student/courses?join=1" className="btn-primary">
                  Gabung Kelas dengan Kode
                </Link>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {data.courses.map((c) => (
                <Link key={c.id} to={`/student/courses/${c.id}`} className="card block hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md">
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {c.category?.name || 'Umum'}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white line-clamp-1">{c.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">Pengajar: {c.teacher?.name}</p>
                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-xs font-semibold">
                      <span className="text-slate-500">Progres Materi</span>
                      <span className="text-indigo-600 dark:text-indigo-400">{c.progress_percent ?? 0}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${c.progress_percent ?? 0}%` }}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Deadlines & Recent Materials */}
        <div className="space-y-6">
          <div className="card">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Calendar className="h-5 w-5 text-amber-500" />
              Deadline Terdekat
            </h2>
            {data.upcoming_deadlines.length === 0 ? (
              <p className="text-sm text-slate-500">Tidak ada deadline tugas mendatang.</p>
            ) : (
              <div className="space-y-3">
                {data.upcoming_deadlines.map((d) => (
                  <Link
                    key={d.id}
                    to={`/student/courses/${d.course_id}?tab=assignments`}
                    className="block rounded-xl border border-slate-100 p-3 hover:border-indigo-300 dark:border-slate-800"
                  >
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{d.title}</p>
                    <p className="text-xs text-slate-500">{d.course_title}</p>
                    <p className="mt-1 text-xs font-semibold text-amber-600">
                      {new Date(d.due_date).toLocaleString('id-ID')}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <FileText className="h-5 w-5 text-indigo-600" />
              Materi Terbaru
            </h2>
            {data.recent_materials.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada materi terbaru.</p>
            ) : (
              <div className="space-y-3">
                {data.recent_materials.map((m) => (
                  <Link
                    key={m.id}
                    to={`/student/courses/${m.course_id}`}
                    className="block border-b border-slate-100 pb-2.5 last:border-0 dark:border-slate-800"
                  >
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{m.title}</p>
                    <p className="text-xs text-slate-500">{m.course?.title}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
