# EduFlow — Simple Learning Management System (LMS)

Platform Learning Management System (LMS) modern, responsif, dan modular dengan arsitektur terpisah antara **Frontend (React + TypeScript + Tailwind CSS + Vite)** dan **Backend (Laravel 11 RESTful API + Laravel Sanctum + MySQL)**.

## 1. Struktur Folder Proyek

```text
simple-lms/
├── docker-compose.yml              # Kontainer MySQL 8.0 siap pakai
├── README.md                       # Panduan instalasi & arsitektur
├── backend/                        # Laravel 11 RESTful API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/
│   │   │   │   ├── Admin/UserManagementController.php
│   │   │   │   ├── AssignmentController.php
│   │   │   │   ├── AuthController.php
│   │   │   │   ├── CategoryController.php
│   │   │   │   ├── CourseController.php
│   │   │   │   ├── DashboardController.php
│   │   │   │   ├── MaterialController.php
│   │   │   │   ├── PublicController.php
│   │   │   │   └── SubmissionController.php
│   │   │   └── Middleware/RoleMiddleware.php
│   │   └── Models/                 # User, Category, Course, Enrollment, Material, MaterialCompletion, Assignment, Submission, ActivityLog
│   ├── bootstrap/app.php           # Registrasi alias middleware 'role' & statefulApi
│   ├── config/cors.php             # Konfigurasi CORS untuk frontend Vite
│   ├── database/
│   │   ├── migrations/             # 9 file migrasi lengkap dengan foreign key
│   │   ├── seeders/DatabaseSeeder.php
│   │   └── schema.sql              # Skema MySQL standalone
│   ├── routes/api.php              # Seluruh endpoint RESTful API terproteksi Sanctum
│   └── tests/Feature/LmsSecurityAndFlowTest.php
└── frontend/                       # React + TypeScript + Tailwind CSS + Vite
    ├── src/
    │   ├── components/
    │   │   ├── auth/ProtectedRoute.tsx
    │   │   ├── layout/DashboardLayout.tsx
    │   │   └── ui/                 # Modal, ConfirmDialog, StatCard, EmptyState, LoadingSpinner, StatusBadge
    │   ├── context/                # AuthContext, ThemeContext (Dark/Light), ToastContext
    │   ├── pages/
    │   │   ├── LandingPage.tsx
    │   │   ├── LoginPage.tsx
    │   │   ├── RegisterPage.tsx
    │   │   ├── admin/              # Dashboard, Users, Categories, Courses, Activities
    │   │   ├── teacher/            # Dashboard, Courses, CourseDetail (Materi, Tugas, Siswa, Penilaian)
    │   │   └── student/            # Dashboard (Continue Learning), Courses (Join Code), CourseDetail, Grades
    │   ├── services/api.ts         # Axios client + Bearer interceptor + download helper
    │   ├── types/index.ts          # Definisi tipe TypeScript
    │   └── App.tsx                 # Routing berbasis role
    └── package.json
```

## 2. Desain Database MySQL

Tabel utama beserta relasi foreign key:
- `users`: menyimpan akun `admin`, `teacher`, dan `student`.
- `categories`: kategori kelas yang dikelola Administrator.
- `courses`: terhubung ke `users.id` (`teacher_id`) dan `categories.id`, memiliki `course_code` unik.
- `enrollments`: tabel relasi many-to-many antara `courses` dan `users` (`student_id`).
- `materials` & `material_completions`: materi teks/PDF/PPT/dokumen per kelas serta pelacakan progres selesai siswa.
- `assignments`: tugas per kelas dengan `due_date`, `max_score`, dan file instruksi opsional.
- `submissions`: pengumpulan tugas oleh siswa (`submitted`, `late`, `graded`), nilai (`score`), dan `feedback`.
- `activity_logs`: pencatatan aktivitas pembelajaran untuk Admin dan Pengajar.

## 3. Cara Menjalankan Proyek Secara Lokal

### Prasyarat
- PHP >= 8.2 & Composer
- Node.js >= 18 & npm
- MySQL 8.0+ (bisa menggunakan XAMPP, Laragon, atau `docker compose up -d`)

### Langkah 1: Setup Database & Backend (Laravel)
```bash
cd backend
cp .env.example .env
# Sesuaikan DB_DATABASE=simple_lms, DB_USERNAME, dan DB_PASSWORD di .env

composer install
php artisan key:generate
php artisan storage:link
php artisan migrate --seed
php artisan serve
```
Backend API akan berjalan di `http://localhost:8000`.

### Langkah 2: Setup Frontend (React + Vite)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend akan berjalan di `http://localhost:5173`.

### Langkah 3: Menjalankan Pengujian Otomatis (Backend)
```bash
cd backend
php artisan test
```

## 4. Akun Demo (Hasil Seeder)

| Role | Email | Password |
| :--- | :--- | :--- |
| Administrator | `admin@eduflow.id` | `password123` |
| Pengajar | `budi@eduflow.id` | `password123` |
| Pengajar 2 | `siti@eduflow.id` | `password123` |
| Siswa | `andi@eduflow.id` | `password123` |
| Siswa 2 | `nadia@eduflow.id` | `password123` |

Kode kelas demo yang tersedia: `WEB-101`, `SQL-202`, `UIX-303`.
