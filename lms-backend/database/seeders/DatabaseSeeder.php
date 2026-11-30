<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Assignment;
use App\Models\Category;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Material;
use App\Models\MaterialCompletion;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Demo Users
        $admin = User::create([
            'name' => 'Administrator EduFlow',
            'email' => 'admin@eduflow.id',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $teacher1 = User::create([
            'name' => 'Dr. Budi Santoso',
            'email' => 'budi@eduflow.id',
            'password' => Hash::make('password123'),
            'role' => 'teacher',
            'is_active' => true,
        ]);

        $teacher2 = User::create([
            'name' => 'Siti Rahmawati, M.Kom',
            'email' => 'siti@eduflow.id',
            'password' => Hash::make('password123'),
            'role' => 'teacher',
            'is_active' => true,
        ]);

        $student1 = User::create([
            'name' => 'Andi Pratama',
            'email' => 'andi@eduflow.id',
            'password' => Hash::make('password123'),
            'role' => 'student',
            'is_active' => true,
        ]);

        $student2 = User::create([
            'name' => 'Nadia Putri',
            'email' => 'nadia@eduflow.id',
            'password' => Hash::make('password123'),
            'role' => 'student',
            'is_active' => true,
        ]);

        // 2. Categories
        $catWeb = Category::create(['name' => 'Pemrograman Web', 'slug' => Str::slug('Pemrograman Web'), 'description' => 'HTML, CSS, JavaScript, React, dan Laravel.']);
        $catData = Category::create(['name' => 'Data & Basis Data', 'slug' => Str::slug('Data & Basis Data'), 'description' => 'SQL, MySQL, pemodelan data, dan analitik.']);
        $catDesign = Category::create(['name' => 'UI/UX Design', 'slug' => Str::slug('UI/UX Design'), 'description' => 'Desain antarmuka modern dan pengalaman pengguna.']);

        // 3. Courses
        $course1 = Course::create([
            'teacher_id' => $teacher1->id,
            'category_id' => $catWeb->id,
            'title' => 'Full-Stack Web Modern dengan React & Laravel',
            'description' => 'Pelajari arsitektur RESTful API, autentikasi Sanctum, dan antarmuka responsif menggunakan React TypeScript & Tailwind CSS.',
            'course_code' => 'WEB-101',
            'is_published' => true,
        ]);

        $course2 = Course::create([
            'teacher_id' => $teacher2->id,
            'category_id' => $catData->id,
            'title' => 'Perancangan Basis Data MySQL Terapan',
            'description' => 'Normalisasi tabel, relasi foreign key, optimasi indeks, dan praktik query analitik pada MySQL.',
            'course_code' => 'SQL-202',
            'is_published' => true,
        ]);

        $course3 = Course::create([
            'teacher_id' => $teacher2->id,
            'category_id' => $catDesign->id,
            'title' => 'Fundamental UI/UX untuk Produk EdTech',
            'description' => 'Merancang dashboard pembelajaran yang bersih, aksesibel, dan mudah digunakan di desktop maupun mobile.',
            'course_code' => 'UIX-303',
            'is_published' => true,
        ]);

        // 4. Enrollments
        Enrollment::create(['course_id' => $course1->id, 'student_id' => $student1->id]);
        Enrollment::create(['course_id' => $course2->id, 'student_id' => $student1->id]);
        Enrollment::create(['course_id' => $course1->id, 'student_id' => $student2->id]);

        // 5. Materials
        $mat1 = Material::create([
            'course_id' => $course1->id,
            'title' => 'Pengenalan Arsitektur REST API & Sanctum',
            'description' => 'Memahami pemisahan frontend dan backend serta autentikasi berbasis token.',
            'content' => "RESTful API memisahkan lapisan tampilan (React) dari logika bisnis (Laravel).\n\nLaravel Sanctum menyediakan autentikasi token yang ringan untuk SPA dan aplikasi mobile.",
            'order_index' => 1,
        ]);

        Material::create([
            'course_id' => $course1->id,
            'title' => 'State Management & Axios Interceptor di React',
            'description' => 'Mengelola sesi pengguna dan menyisipkan Bearer token secara otomatis.',
            'content' => "Dengan Axios interceptor, setiap permintaan API otomatis menyertakan header Authorization: Bearer <token> dan menangani status 401 secara terpusat.",
            'order_index' => 2,
        ]);

        Material::create([
            'course_id' => $course2->id,
            'title' => 'Normalisasi 1NF, 2NF, dan 3NF pada MySQL',
            'description' => 'Menghindari anomali data dengan relasi foreign key yang tepat.',
            'content' => "Normalisasi memastikan setiap entitas disimpan satu kali dan dihubungkan melalui kunci primer serta kunci asing.",
            'order_index' => 1,
        ]);

        MaterialCompletion::create([
            'material_id' => $mat1->id,
            'student_id' => $student1->id,
        ]);

        // 6. Assignments
        $assign1 = Assignment::create([
            'course_id' => $course1->id,
            'title' => 'Tugas 1: Membuat Endpoint CRUD Kelas',
            'description' => 'Buat dokumentasi endpoint CRUD beserta validasi input untuk manajemen kelas.',
            'due_date' => now()->addDays(5),
            'max_score' => 100,
        ]);

        $assign2 = Assignment::create([
            'course_id' => $course1->id,
            'title' => 'Tugas 2: Integrasi Halaman Login React',
            'description' => 'Hubungkan formulir login React dengan endpoint /api/auth/login dan simpan token.',
            'due_date' => now()->addDays(10),
            'max_score' => 100,
        ]);

        // 7. Submissions
        Submission::create([
            'assignment_id' => $assign1->id,
            'student_id' => $student1->id,
            'answer_text' => 'Endpoint GET/POST/PUT/DELETE /api/courses telah diimplementasikan lengkap dengan validasi dan RoleMiddleware.',
            'submitted_at' => now()->subDay(),
            'status' => 'graded',
            'score' => 92,
            'feedback' => 'Struktur controller sudah sangat rapi dan validasi lengkap. Pertahankan!',
            'graded_at' => now()->subHours(6),
            'graded_by' => $teacher1->id,
        ]);

        Submission::create([
            'assignment_id' => $assign1->id,
            'student_id' => $student2->id,
            'answer_text' => 'Sudah membuat migration dan controller untuk courses.',
            'submitted_at' => now()->subHours(3),
            'status' => 'submitted',
        ]);

        // 8. Activity Logs
        ActivityLog::record($admin->id, 'system.seed', 'Data awal EduFlow LMS berhasil diinisialisasi.');
        ActivityLog::record($teacher1->id, 'course.create', "Dr. Budi Santoso membuat kelas '{$course1->title}'.", Course::class, $course1->id);
        ActivityLog::record($student1->id, 'course.join', "Andi Pratama bergabung ke kelas '{$course1->title}'.", Course::class, $course1->id);
    }
}
