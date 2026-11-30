import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, Plus } from 'lucide-react';
import api from '../../services/api';
import { Course } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../../components/ui/Modal';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';

export const StudentCoursesPage: React.FC = () => {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [joinOpen, setJoinOpen] = useState(false);
  const [courseCode, setCourseCode] = useState('');
  const [joining, setJoining] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/courses').then((res) => setCourses(res.data.data || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    if (searchParams.get('join') === '1') setJoinOpen(true);
  }, []);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoining(true);
    try {
      const res = await api.post('/courses/join', { course_code: courseCode });
      showToast(res.data.message);
      setJoinOpen(false);
      setCourseCode('');
      load();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Gagal bergabung ke kelas.', 'error');
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Kelas Saya</h1>
          <p className="text-sm text-slate-500">Daftar seluruh kelas yang sedang Anda ikuti.</p>
        </div>
        <button onClick={() => setJoinOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> Gabung dengan Kode
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Belum ada kelas yang diikuti"
          description="Masukkan kode kelas dari pengajar untuk mulai belajar."
          action={
            <button onClick={() => setJoinOpen(true)} className="btn-primary">
              Gabung Kelas
            </button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <Link key={c.id} to={`/student/courses/${c.id}`} className="card flex flex-col justify-between overflow-hidden p-0 hover:-translate-y-0.5 hover:shadow-md">
              <div>
                <div className="h-36 bg-gradient-to-br from-indigo-600 to-blue-700">
                  {c.thumbnail_url ? (
                    <img src={c.thumbnail_url} alt={c.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-white/30">
                      <BookOpen className="h-12 w-12" />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {c.category?.name || 'Umum'}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">{c.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">Pengajar: {c.teacher?.name}</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500 dark:border-slate-800">
                <span>{c.materials_count ?? 0} Materi</span>
                <span>{c.assignments_count ?? 0} Tugas</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">Buka →</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Modal open={joinOpen} onClose={() => setJoinOpen(false)} title="Gabung Kelas Baru" maxWidth="max-w-md">
        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold">Kode Kelas</label>
            <input
              required
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
              placeholder="Contoh: WEB-101"
              className="input-field font-mono uppercase tracking-wider"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setJoinOpen(false)} className="btn-secondary">Batal</button>
            <button type="submit" disabled={joining} className="btn-primary">{joining ? 'Memproses...' : 'Gabung'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
