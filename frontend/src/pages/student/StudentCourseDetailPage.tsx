import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, ClipboardCheck, Download, FileText, Upload } from 'lucide-react';
import api, { downloadFile } from '../../services/api';
import { Assignment, Course, Material, SubmissionStatus } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../../components/ui/Modal';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { SubmissionStatusBadge } from '../../components/ui/StatusBadge';

export const StudentCourseDetailPage: React.FC = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [course, setCourse] = useState<Course | null>(null);
  const [tab, setTab] = useState<'materials' | 'assignments'>((searchParams.get('tab') as any) || 'materials');
  const [loading, setLoading] = useState(true);

  const [submitTarget, setSubmitTarget] = useState<Assignment | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [answerFile, setAnswerFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    api.get(`/courses/${id}`).then((res) => setCourse(res.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const toggleComplete = async (material: Material) => {
    const res = await api.post(`/materials/${material.id}/complete`);
    showToast(res.data.message);
    load();
  };

  const handleSubmitAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitTarget) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      if (answerText) fd.append('answer_text', answerText);
      if (answerFile) fd.append('file', answerFile);
      const res = await api.post(`/assignments/${submitTarget.id}/submit`, fd);
      showToast(res.data.message);
      setSubmitTarget(null);
      setAnswerText('');
      setAnswerFile(null);
      load();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Gagal mengumpulkan tugas.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!course) return null;

  return (
    <div className="space-y-6">
      <Link to="/student/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
        <ArrowLeft className="h-4 w-4" /> Kembali ke Kelas Saya
      </Link>

      <div className="card">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          {course.category?.name || 'Umum'} • Pengajar: {course.teacher?.name}
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{course.title}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{course.description}</p>
      </div>

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setTab('materials')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold ${
            tab === 'materials' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'
          }`}
        >
          <FileText className="h-4 w-4" /> Materi ({course.materials?.length ?? 0})
        </button>
        <button
          onClick={() => setTab('assignments')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold ${
            tab === 'assignments' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'
          }`}
        >
          <ClipboardCheck className="h-4 w-4" /> Tugas ({course.assignments?.length ?? 0})
        </button>
      </div>

      {tab === 'materials' && (
        <div className="space-y-4">
          {course.materials?.map((m) => (
            <div key={m.id} className="card space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{m.title}</h3>
                  {m.description && <p className="text-sm text-slate-500">{m.description}</p>}
                </div>
                <button
                  onClick={() => toggleComplete(m)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    m.is_completed
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {m.is_completed ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                  {m.is_completed ? 'Selesai Dipelajari' : 'Tandai Selesai'}
                </button>
              </div>
              {m.content && (
                <div className="whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
                  {m.content}
                </div>
              )}
              {m.file_name && (
                <button
                  onClick={() => downloadFile(`/materials/${m.id}/download`, m.file_name!)}
                  className="btn-secondary px-3.5 py-2 text-xs"
                >
                  <Download className="h-4 w-4" /> Unduh Materi: {m.file_name}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'assignments' && (
        <div className="space-y-4">
          {course.assignments?.map((a) => {
            const sub = a.my_submission;
            const status: SubmissionStatus = sub ? sub.status : 'not_submitted';
            return (
              <div key={a.id} className="card space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{a.title}</h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{a.description}</p>
                    <p className="mt-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
                      Deadline: {new Date(a.due_date).toLocaleString('id-ID')} • Nilai Maks: {a.max_score}
                    </p>
                  </div>
                  <SubmissionStatusBadge status={status} />
                </div>

                {sub?.status === 'graded' && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/40">
                    <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                      Nilai Anda: {sub.score} / {a.max_score}
                    </p>
                    {sub.feedback && (
                      <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-200">
                        Feedback Pengajar: {sub.feedback}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {a.instruction_file_name && (
                    <button
                      onClick={() => downloadFile(`/assignments/${a.id}/download`, a.instruction_file_name!)}
                      className="btn-secondary px-3.5 py-2 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" /> File Instruksi
                    </button>
                  )}
                  {status !== 'graded' && (
                    <button
                      onClick={() => {
                        setSubmitTarget(a);
                        setAnswerText(sub?.answer_text || '');
                        setAnswerFile(null);
                      }}
                      className="btn-primary px-4 py-2 text-xs"
                    >
                      <Upload className="h-3.5 w-3.5" /> {sub ? 'Perbarui Jawaban' : 'Kumpulkan Tugas'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={!!submitTarget} onClose={() => setSubmitTarget(null)} title={`Kumpulkan Tugas: ${submitTarget?.title || ''}`}>
        <form onSubmit={handleSubmitAssignment} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold">Jawaban Teks</label>
            <textarea
              rows={4}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder="Tulis ringkasan jawaban atau tautan tugas Anda..."
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Unggah File Jawaban (PDF, DOCX, ZIP, dll.)</label>
            <input type="file" onChange={(e) => setAnswerFile(e.target.files?.[0] || null)} className="input-field" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setSubmitTarget(null)} className="btn-secondary">Batal</button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Mengirim...' : 'Kirim Tugas'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
