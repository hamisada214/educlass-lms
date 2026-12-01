import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  Moon,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Course } from '../types';

export const LandingPage: React.FC = () => {
  const { user, getDashboardPath } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState({ total_courses: 0, total_teachers: 0, total_students: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/landing')
      .then((res) => {
        setCourses(res.data.courses || []);
        setStats(res.data.stats || { total_courses: 0, total_teachers: 0, total_students: 0 });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const features = [
    {
      icon: BookOpen,
      title: 'Manajemen Kelas Terstruktur',
      desc: 'Pengajar dapat membuat kelas, membagikan kode kelas unik, dan memantau siswa dalam satu tempat.',
    },
    {
      icon: FileText,
      title: 'Materi Digital Multi-Format',
      desc: 'Unggah dan unduh materi pembelajaran berupa teks, PDF, PowerPoint, hingga dokumen pendukung.',
    },
    {
      icon: ClipboardCheck,
      title: 'Tugas & Penilaian Transparan',
      desc: 'Kelola deadline tugas, pengumpulan jawaban siswa, penilaian numerik, serta feedback personal.',
    },
    {
      icon: ShieldCheck,
      title: 'Hak Akses Tiga Peran',
      desc: 'Dashboard terpisah untuk Administrator, Pengajar, dan Siswa dengan keamanan Laravel Sanctum.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5"
          >
            <img
              src="/logo.png"
              alt="Logo EduClass"
              className="h-9 w-9 rounded-xl object-contain"
            />
            <span className="text-xl font-extrabold tracking-tight">
              Edu<span className="text-indigo-600 dark:text-indigo-400">Class</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
            <a href="#fitur" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Fitur
            </a>
            <a href="#kelas" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Daftar Kelas
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              title="Ubah Tema"
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            {user ? (
              <div className="flex items-center gap-2.5">
                <span className="hidden text-xs font-semibold text-slate-600 dark:text-slate-300 sm:inline">
                  Halo, {user.name}
                </span>
                <Link to={getDashboardPath(user.role)} className="btn-primary">
                  <LayoutDashboard className="h-4 w-4" />
                  Ke Dashboard
                </Link>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">
                  Masuk
                </Link>
                <Link to="/register" className="btn-primary">
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
              Platform Pembelajaran Digital Modern
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              Kelola Kelas, Materi, dan Tugas dalam Satu{' '}
              <span className="text-indigo-600 dark:text-indigo-400">Platform Terpadu</span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
              EduClass menghubungkan administrator, pengajar, dan siswa melalui antarmuka yang bersih,
              responsif, dan fokus pada kemudahan proses belajar mengajar.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              {user ? (
                <Link to={getDashboardPath(user.role)} className="btn-primary px-6 py-3 text-base">
                  <LayoutDashboard className="h-5 w-5" />
                  Kembali ke Dashboard
                  <ArrowRight className="h-5 w-5" />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn-primary px-6 py-3 text-base">
                    Mulai Belajar Sekarang
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                  <Link to="/login" className="btn-secondary px-6 py-3 text-base">
                    Masuk ke Akun
                  </Link>
                </>
              )}
            </div>

            {/* Platform Stats */}
            <div className="mt-14 grid grid-cols-3 gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div>
                <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 sm:text-3xl">
                  {stats.total_courses}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">Kelas Aktif</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 sm:text-3xl">
                  {stats.total_teachers}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">Pengajar</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 sm:text-3xl">
                  {stats.total_students}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">Siswa Terdaftar</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="fitur" className="border-t border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Dirancang untuk Pembelajaran Efektif
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Fitur esensial yang langsung mendukung kegiatan belajar mengajar tanpa kerumitan.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card hover:-translate-y-1 hover:shadow-md">
                  <div className="inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Available Courses */}
      <section id="kelas" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Daftar Kelas Tersedia
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-400">
                Masuk sebagai siswa dan gunakan kode kelas untuk mulai mengikuti pembelajaran.
              </p>
            </div>
            {user ? (
              <Link to={getDashboardPath(user.role)} className="btn-secondary">
                Buka Dashboard Saya
              </Link>
            ) : (
              <Link to="/register" className="btn-secondary">
                Daftar sebagai Siswa
              </Link>
            )}
          </div>

          {loading ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500 dark:border-slate-700">
              Belum ada kelas yang dipublikasikan.
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <div key={course.id} className="card flex flex-col justify-between p-0 overflow-hidden hover:shadow-lg">
                  <div>
                    <div className="h-40 w-full bg-gradient-to-br from-indigo-600 to-blue-700 relative overflow-hidden">
                      {course.thumbnail_url ? (
                        <img
                          src={course.thumbnail_url}
                          alt={course.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-white/30">
                          <BookOpen className="h-14 w-14" />
                        </div>
                      )}
                      {course.category && (
                        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-indigo-700 shadow-sm">
                          {course.category.name}
                        </span>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white line-clamp-2">
                        {course.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                        {course.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {course.teacher?.name || 'Pengajar'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {course.enrollments_count ?? 0} siswa
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2"
          >
            <img src="/logo.png" alt="Logo EduClass" className="h-6 w-6 rounded-md object-contain" />
            <span className="font-bold text-slate-900 dark:text-white">EduClass</span>
          </Link>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} EduClass Learning Management System.
          </p>
        </div>
      </footer>
    </div>
  );
};