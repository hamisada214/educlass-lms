import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, Copy, Pencil, Plus, Trash2, Users } from 'lucide-react';
import api from '../../services/api';
import { Category, Course } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';

export const TeacherCoursesPage: React.FC = () => {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [thumbnail, setThumbnail] = useState<File | null>(null);

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/courses'), api.get('/categories')])
      .then(([cRes, catRes]) => {
        setCourses(cRes.data.data || []);
        setCategories(catRes.data.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    if (searchParams.get('create') === '1') {
      setModalOpen(true);
    }
  }, []);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setCategoryId('');
    setThumbnail(null);
    setModalOpen(true);
  };

  const openEdit = (c: Course) => {
    setEditing(c);
    setTitle(c.title);
    setDescription(c.description);
    setCategoryId(c.category_id ? String(c.category_id) : '');
    setThumbnail(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', description);
      if (categoryId) fd.append('category_id', categoryId);
      if (thumbnail) fd.append('thumbnail', thumbnail);

      if (editing) {
        await api.post(`/courses/${editing.id}`, fd);
        showToast('Kelas berhasil diperbarui.');
      } else {
        await api.post('/courses', fd);
        showToast('Kelas baru berhasil dibuat.');
      }
      setModalOpen(false);
      load();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Gagal menyimpan kelas.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await api.delete(`/courses/${deleteTarget.id}`);
      showToast('Kelas berhasil dihapus.');
      setDeleteTarget(null);
      load();
    } finally {
      setSaving(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    showToast(`Kode kelas ${code} disalin!`, 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Kelas Saya</h1>
          <p className="text-sm text-slate-500">Buat dan kelola kelas yang Anda ajar.</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Buat Kelas
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Belum ada kelas"
          description="Mulai dengan membuat kelas pembelajaran baru."
          action={
            <button onClick={openCreate} className="btn-primary">
              <Plus className="h-4 w-4" /> Buat Kelas
            </button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <div key={c.id} className="card flex flex-col justify-between overflow-hidden p-0">
              <div>
                <div className="h-36 bg-gradient-to-br from-indigo-600 to-blue-700 relative">
                  {c.thumbnail_url ? (
                    <img src={c.thumbnail_url} alt={c.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-white/30">
                      <BookOpen className="h-12 w-12" />
                    </div>
                  )}
                  <button
                    onClick={() => copyCode(c.course_code)}
                    title="Salin kode kelas"
                    className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700 shadow-sm hover:bg-white"
                  >
                    {c.course_code} <Copy className="h-3 w-3" />
                  </button>
                </div>
                <div className="p-5">
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {c.category?.name || 'Umum'}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">{c.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-500 line-clamp-2">{c.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 dark:border-slate-800">
                <Link to={`/teacher/courses/${c.id}`} className="text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400">
                  Kelola Materi & Tugas →
                </Link>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => openEdit(c)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => setDeleteTarget(c)} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Kelas' : 'Buat Kelas Baru'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold">Nama Kelas</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" placeholder="Contoh: Pemrograman Web Modern" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Kategori</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input-field">
              <option value="">Pilih Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Deskripsi Kelas</label>
            <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Thumbnail Kelas (JPG/PNG, maks 2MB)</label>
            <input type="file" accept="image/*" onChange={(e) => setThumbnail(e.target.files?.[0] || null)} className="input-field" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Batal</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Menyimpan...' : 'Simpan Kelas'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Kelas"
        message={`Hapus kelas "${deleteTarget?.title}"? Seluruh materi, tugas, dan data pengumpulan akan ikut terhapus.`}
        loading={saving}
      />
    </div>
  );
};
