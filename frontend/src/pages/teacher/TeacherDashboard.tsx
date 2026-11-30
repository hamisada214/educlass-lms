import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, BookOpen, ClipboardCheck, Clock, FileText, Plus, Users } from 'lucide-react';
import api from '../../services/api';
import { ActivityLog, Course } from '../../types';
import { StatCard } from '../../components/ui/StatCard';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';

export const TeacherDashboard: React.FC = () => {
  const [data, setData] = useState<{
    stats: {
      total_courses: number;
      total_students: number;
      total_materials: number;
      total_assignments: number;
      ungraded_submissions: number;
    };
    courses: Course[];
    recent_activities: ActivityLog[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/teacher').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Dashboard Pengajar</h1>
          <p className="text-sm text-slate-500">Kelola kelas, materi pembelajaran, tugas, dan penilaian siswa.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/teacher/courses?create=1" className="btn-primary">
            <Plus className="h-4 w-4" /> Buat Kelas
          </Link>
          {data.courses[0] && (
            <>
              <Link to={`/teacher/courses/${data.courses[0].id}?tab=materials`} className="btn-secondary">
                <FileText className="h-4 w-4" /> Tambah Materi
              </Link>
              <Link to={`/teacher/courses/${data.courses[0].id}?tab=assignments`} className="btn-secondary">
                <ClipboardCheck className="h-4 w-4" /> Buat Tugas
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Kelas Dikelola" value={data.stats.total_courses} icon={BookOpen} color="indigo" />
        <StatCard label="Total Siswa" value={data.stats.total_students} icon={Users} color="emerald" />
        <StatCard label="Total Materi" value={data.stats.total_materials} icon={FileText} color="blue" />
        <StatCard label="Total Tugas" value={data.stats.total_assignments} icon={ClipboardCheck} color="amber" />
        <StatCard label="Belum Dinilai" value={data.stats.ungraded_submissions} icon={Clock} color="rose" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Kelas yang Anda Kelola</h2>
            <Link to="/teacher/courses" className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Kelola Semua
            </Link>
          </div>
          {data.courses.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="Belum ada kelas"
              description="Buat kelas pertama Anda dan bagikan kode kelas kepada siswa."
              action={
                <Link to="/teacher/courses?create=1" className="btn-primary">
                  <Plus className="h-4 w-4" /> Buat Kelas Pertama
                </Link>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {data.courses.map((c) => (
                <Link key={c.id} to={`/teacher/courses/${c.id}`} className="card block hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {c.course_code}
                    </span>
                    <span className="text-xs text-slate-500">{c.category?.name || 'Umum'}</span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white line-clamp-1">{c.title}</h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">{c.description}</p>
                  <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800">
                    <span>{c.enrollments_count ?? 0} Siswa</span>
                    <span>{c.materials_count ?? 0} Materi</span>
                    <span>{c.assignments_count ?? 0} Tugas</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Activity className="h-5 w-5 text-indigo-600" />
            Aktivitas Terbaru
          </h2>
          <div className="space-y-3">
            {data.recent_activities.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada aktivitas terbaru.</p>
            ) : (
              data.recent_activities.map((a) => (
                <div key={a.id} className="border-b border-slate-100 pb-3 last:border-0 dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300">{a.description}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{new Date(a.created_at).toLocaleString('id-ID')}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
