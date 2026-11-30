import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ClipboardCheck,
  Copy,
  Download,
  FileText,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import api, { downloadFile } from '../../services/api';
import { Assignment, Course, Material, Submission, User } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../../components/ui/Modal';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { SubmissionStatusBadge } from '../../components/ui/StatusBadge';

export const TeacherCourseDetailPage: React.FC = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [course, setCourse] = useState<Course | null>(null);
  const [students, setStudents] = useState<User[]>([]);
  const [tab, setTab] = useState<'materials' | 'assignments' | 'students'>(
    (searchParams.get('tab') as any) || 'materials'
  );
  const [loading, setLoading] = useState(true);

  // Material modal
  const [matModal, setMatModal] = useState(false);
  const [matTitle, setMatTitle] = useState('');
  const [matDesc, setMatDesc] = useState('');
  const [matContent, setMatContent] = useState('');
  const [matFile, setMatFile] = useState<File | null>(null);

  // Assignment modal
  const [assignModal, setAssignModal] = useState(false);
  const [assignTitle, setAssignTitle] = useState('');
  const [assignDesc, setAssignDesc] = useState('');
  const [assignDue, setAssignDue] = useState('');
  const [assignMax, setAssignMax] = useState('100');
  const [assignFile, setAssignFile] = useState<File | null>(null);

  // Submissions & Grading modal
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [gradingSub, setGradingSub] = useState<Submission | null>(null);
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCourse = () => {
    setLoading(true);
    Promise.all([api.get(`/courses/${id}`), api.get(`/courses/${id}/students`)])
      .then(([cRes, sRes]) => {
        setCourse(cRes.data.data);
        setStudents(sRes.data.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourse();
  }, [id]);

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', matTitle);
      fd.append('description', matDesc);
      fd.append('content', matContent);
      if (matFile) fd.append('file', matFile);
      await api.post(`/courses/${id}/materials`, fd);
      showToast('Materi berhasil ditambahkan.');
      setMatModal(false);
      setMatTitle('');
      setMatDesc('');
      setMatContent('');
      setMatFile(null);
      loadCourse();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Gagal menambah materi.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMaterial = async (matId: number) => {
    await api.delete(`/materials/${matId}`);
    showToast('Materi dihapus.');
    loadCourse();
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', assignTitle);
      fd.append('description', assignDesc);
      fd.append('due_date', assignDue);
      fd.append('max_score', assignMax);
      if (assignFile) fd.append('instruction_file', assignFile);
      await api.post(`/courses/${id}/assignments`, fd);
      showToast('Tugas berhasil dibuat.');
      setAssignModal(false);
      setAssignTitle('');
      setAssignDesc('');
      setAssignDue('');
      setAssignFile(null);
      loadCourse();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Gagal membuat tugas.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAssignment = async (assignId: number) => {
    await api.delete(`/assignments/${assignId}`);
    showToast('Tugas dihapus.');
    loadCourse();
  };

  const openSubmissions = async (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    const res = await api.get(`/assignments/${assignment.id}/submissions`);
    setSubmissions(res.data.data || []);
  };

  const handleGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSub) return;
    setSaving(true);
    try {
      await api.post(`/submissions/${gradingSub.id}/grade`, {
        score: Number(score),
        feedback,
      });
      showToast('Nilai dan feedback berhasil disimpan.');
      setGradingSub(null);
      if (selectedAssignment) openSubmissions(selectedAssignment);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Gagal menyimpan nilai.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!course) return null;

  return (
    <div className="space-y-6">
      <Link to="/teacher/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
        <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Kelas
      </Link>

      {/* Course Header */}
      <div className="card flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            {course.category?.name || 'Umum'}
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{course.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{course.description}</p>
        </div>
        <button
          onClick={() => {
            navigator.clipboard.writeText(course.course_code);
            showToast(`Kode kelas ${course.course_code} disalin!`, 'info');
          }}
          className="btn-secondary shrink-0 font-mono"
        >
          Kode: {course.course_code} <Copy className="h-4 w-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        {[
          { key: 'materials', label: `Materi (${course.materials?.length ?? 0})`, icon: FileText },
          { key: 'assignments', label: `Tugas (${course.assignments?.length ?? 0})`, icon: ClipboardCheck },
          { key: 'students', label: `Siswa (${students.length})`, icon: Users },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key as any)}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                tab === t.key
                  ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Materials Tab */}
      {tab === 'materials' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => setMatModal(true)} className="btn-primary">
              <Plus className="h-4 w-4" /> Tambah Materi
            </button>
          </div>
          {course.materials?.map((m: Material) => (
            <div key={m.id} className="card flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{m.title}</h3>
                {m.description && <p className="text-sm text-slate-500">{m.description}</p>}
                {m.content && (
                  <p className="mt-2 whitespace-pre-line rounded-xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
                    {m.content}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {m.file_name && (
                  <button
                    onClick={() => downloadFile(`/materials/${m.id}/download`, m.file_name!)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" /> {m.file_name}
                  </button>
                )}
                <button
                  onClick={() => handleDeleteMaterial(m.id)}
                  className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Assignments Tab */}
      {tab === 'assignments' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => setAssignModal(true)} className="btn-primary">
              <Plus className="h-4 w-4" /> Buat Tugas
            </button>
          </div>
          {course.assignments?.map((a: Assignment) => (
            <div key={a.id} className="card flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{a.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{a.description}</p>
                <p className="mt-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  Deadline: {new Date(a.due_date).toLocaleString('id-ID')} • Nilai Maks: {a.max_score}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button onClick={() => openSubmissions(a)} className="btn-primary px-3.5 py-2 text-xs">
                  Lihat Pengumpulan & Nilai
                </button>
                <button
                  onClick={() => handleDeleteAssignment(a.id)}
                  className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Students Tab */}
      {tab === 'students' && (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60">
              <tr>
                <th className="px-5 py-3.5">Nama Siswa</th>
                <th className="px-5 py-3.5">Email</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((s) => (
                <tr key={s.id}>
                  <td className="px-5 py-3.5 font-semibold">{s.name}</td>
                  <td className="px-5 py-3.5 text-slate-500">{s.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Material Modal */}
      <Modal open={matModal} onClose={() => setMatModal(false)} title="Tambah Materi Pembelajaran">
        <form onSubmit={handleCreateMaterial} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold">Judul Materi</label>
            <input required value={matTitle} onChange={(e) => setMatTitle(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Deskripsi Singkat</label>
            <input value={matDesc} onChange={(e) => setMatDesc(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Konten Teks</label>
            <textarea rows={4} value={matContent} onChange={(e) => setMatContent(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">File Lampiran (PDF, PPT, PPTX, DOC, DOCX)</label>
            <input type="file" accept=".pdf,.ppt,.pptx,.doc,.docx,.txt,.zip" onChange={(e) => setMatFile(e.target.files?.[0] || null)} className="input-field" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setMatModal(false)} className="btn-secondary">Batal</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Mengunggah...' : 'Simpan Materi'}</button>
          </div>
        </form>
      </Modal>

      {/* Add Assignment Modal */}
      <Modal open={assignModal} onClose={() => setAssignModal(false)} title="Buat Tugas Baru">
        <form onSubmit={handleCreateAssignment} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold">Judul Tugas</label>
            <input required value={assignTitle} onChange={(e) => setAssignTitle(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Instruksi / Deskripsi</label>
            <textarea required rows={3} value={assignDesc} onChange={(e) => setAssignDesc(e.target.value)} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-semibold">Deadline</label>
              <input type="datetime-local" required value={assignDue} onChange={(e) => setAssignDue(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold">Nilai Maksimal</label>
              <input type="number" min={1} max={1000} value={assignMax} onChange={(e) => setAssignMax(e.target.value)} className="input-field" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">File Instruksi (Opsional)</label>
            <input type="file" onChange={(e) => setAssignFile(e.target.files?.[0] || null)} className="input-field" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setAssignModal(false)} className="btn-secondary">Batal</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Menyimpan...' : 'Buat Tugas'}</button>
          </div>
        </form>
      </Modal>

      {/* Submissions List Modal */}
      <Modal
        open={!!selectedAssignment}
        onClose={() => setSelectedAssignment(null)}
        title={`Pengumpulan: ${selectedAssignment?.title || ''}`}
        maxWidth="max-w-3xl"
      >
        {submissions.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">Belum ada siswa yang mengumpulkan tugas ini.</p>
        ) : (
          <div className="space-y-3">
            {submissions.map((sub) => (
              <div key={sub.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{sub.student?.name}</p>
                    <p className="text-xs text-slate-500">
                      Dikumpulkan: {new Date(sub.submitted_at).toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <SubmissionStatusBadge status={sub.status} />
                    {sub.score !== null && sub.score !== undefined && (
                      <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        Nilai: {sub.score}
                      </span>
                    )}
                  </div>
                </div>
                {sub.answer_text && (
                  <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {sub.answer_text}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  {sub.file_name ? (
                    <button
                      onClick={() => downloadFile(`/submissions/${sub.id}/download`, sub.file_name!)}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" /> Unduh: {sub.file_name}
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">Tidak ada lampiran file</span>
                  )}
                  <button
                    onClick={() => {
                      setGradingSub(sub);
                      setScore(sub.score !== null && sub.score !== undefined ? String(sub.score) : '');
                      setFeedback(sub.feedback || '');
                    }}
                    className="btn-primary px-3.5 py-1.5 text-xs"
                  >
                    {sub.status === 'graded' ? 'Ubah Nilai' : 'Beri Nilai'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Grade Modal */}
      <Modal open={!!gradingSub} onClose={() => setGradingSub(null)} title={`Penilaian — ${gradingSub?.student?.name || ''}`}>
        <form onSubmit={handleGrade} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold">Nilai (0 - {selectedAssignment?.max_score ?? 100})</label>
            <input
              type="number"
              required
              min={0}
              max={selectedAssignment?.max_score ?? 100}
              step="0.5"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Feedback Pengajar</label>
            <textarea
              rows={3}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Berikan catatan evaluasi yang membangun untuk siswa..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setGradingSub(null)} className="btn-secondary">Batal</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Menyimpan...' : 'Simpan Nilai'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
