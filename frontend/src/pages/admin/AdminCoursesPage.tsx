import React, { useEffect, useState } from 'react';
import { BookOpen, Trash2, Users } from 'lucide-react';
import api from '../../services/api';
import { Course } from '../../types';
import { useToast } from '../../context/ToastContext';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

export const AdminCoursesPage: React.FC = () => {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/courses').then((res) => setCourses(res.data.data || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/courses/${deleteTarget.id}`);
      showToast('Kelas berhasil dihapus.');
      setDeleteTarget(null);
      load();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Seluruh Kelas Pembelajaran</h1>
        <p className="text-sm text-slate-500">Pantau dan kelola semua kelas yang dibuat oleh para pengajar.</p>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : courses.length === 0 ? (
        <EmptyState icon={BookOpen} title="Belum ada kelas" description="Belum ada kelas yang dibuat di sistem." />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60">
                <tr>
                  <th className="px-5 py-3.5">Nama Kelas</th>
                  <th className="px-5 py-3.5">Pengajar</th>
                  <th className="px-5 py-3.5">Kategori</th>
                  <th className="px-5 py-3.5">Kode</th>
                  <th className="px-5 py-3.5">Siswa</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {courses.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">{c.title}</td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{c.teacher?.name}</td>
                    <td className="px-5 py-3.5">{c.category?.name || '-'}</td>
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">{c.course_code}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {c.enrollments_count ?? 0}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button onClick={() => setDeleteTarget(c)} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Kelas"
        message={`Hapus kelas "${deleteTarget?.title}" beserta seluruh materi dan tugas di dalamnya?`}
        loading={deleting}
      />
    </div>
  );
};
