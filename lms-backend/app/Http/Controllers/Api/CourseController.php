<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Course;
use App\Models\Enrollment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CourseController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Course::with(['teacher:id,name,email', 'category:id,name,slug'])
            ->withCount(['enrollments', 'materials', 'assignments']);

        if ($user->isTeacher()) {
            $query->where('teacher_id', $user->id);
        } elseif ($user->isStudent()) {
            $enrolledIds = $user->enrollments()->pluck('course_id');
            $query->whereIn('id', $enrolledIds);
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }

        if ($request->filled('search')) {
            $search = $request->string('search');
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('course_code', 'like', "%{$search}%");
            });
        }

        return response()->json(['data' => $query->latest()->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'teacher_id' => ['nullable', 'exists:users,id'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'is_published' => ['sometimes', 'boolean'],
        ]);

        $thumbnailPath = null;
        if ($request->hasFile('thumbnail')) {
            $thumbnailPath = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $teacherId = $user->isAdmin() && !empty($validated['teacher_id'])
            ? $validated['teacher_id']
            : $user->id;

        $course = Course::create([
            'teacher_id' => $teacherId,
            'category_id' => $validated['category_id'] ?? null,
            'title' => $validated['title'],
            'description' => $validated['description'],
            'thumbnail' => $thumbnailPath,
            'course_code' => Course::generateUniqueCode(),
            'is_published' => $validated['is_published'] ?? true,
        ]);

        ActivityLog::record($user->id, 'course.create', "{$user->name} membuat kelas '{$course->title}'.", Course::class, $course->id);

        return response()->json([
            'message' => 'Kelas berhasil dibuat.',
            'data' => $course->load(['teacher:id,name', 'category:id,name']),
        ], 201);
    }

    public function show(Request $request, Course $course): JsonResponse
    {
        $user = $request->user();

        if ($user->isTeacher() && $course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Anda hanya dapat mengakses kelas milik Anda sendiri.'], 403);
        }

        if ($user->isStudent() && !$course->enrollments()->where('student_id', $user->id)->exists()) {
            return response()->json(['message' => 'Anda belum bergabung pada kelas ini.'], 403);
        }

        $course->load([
            'teacher:id,name,email',
            'category:id,name,slug',
            'materials',
            'assignments',
        ])->loadCount(['enrollments', 'materials', 'assignments']);

        if ($user->isStudent()) {
            $completedIds = $user->materialCompletions()->pluck('material_id')->toArray();
            $course->materials->each(function ($material) use ($completedIds) {
                $material->is_completed = in_array($material->id, $completedIds, true);
            });

            $submissions = $user->submissions()
                ->whereIn('assignment_id', $course->assignments->pluck('id'))
                ->get()
                ->keyBy('assignment_id');

            $course->assignments->each(function ($assignment) use ($submissions) {
                $assignment->my_submission = $submissions->get($assignment->id);
            });
        }

        return response()->json(['data' => $course]);
    }

    public function update(Request $request, Course $course): JsonResponse
    {
        $user = $request->user();
        if ($user->isTeacher() && $course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Anda hanya dapat mengubah kelas milik Anda sendiri.'], 403);
        }

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'is_published' => ['sometimes', 'boolean'],
        ]);

        if ($request->hasFile('thumbnail')) {
            if ($course->thumbnail) {
                Storage::disk('public')->delete($course->thumbnail);
            }
            $validated['thumbnail'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $course->update($validated);

        ActivityLog::record($user->id, 'course.update', "{$user->name} memperbarui kelas '{$course->title}'.", Course::class, $course->id);

        return response()->json([
            'message' => 'Kelas berhasil diperbarui.',
            'data' => $course->load(['teacher:id,name', 'category:id,name']),
        ]);
    }

    public function destroy(Request $request, Course $course): JsonResponse
    {
        $user = $request->user();
        if ($user->isTeacher() && $course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Anda hanya dapat menghapus kelas milik Anda sendiri.'], 403);
        }

        if ($course->thumbnail) {
            Storage::disk('public')->delete($course->thumbnail);
        }

        $title = $course->title;
        $course->delete();

        ActivityLog::record($user->id, 'course.delete', "{$user->name} menghapus kelas '{$title}'.");

        return response()->json(['message' => 'Kelas berhasil dihapus.']);
    }

    public function joinByCode(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'course_code' => ['required', 'string'],
        ]);

        $code = strtoupper(trim($validated['course_code']));
        $course = Course::where('course_code', $code)->where('is_published', true)->first();

        if (!$course) {
            return response()->json(['message' => 'Kode kelas tidak ditemukan atau kelas belum dipublikasikan.'], 404);
        }

        $student = $request->user();
        $exists = Enrollment::where('course_id', $course->id)
            ->where('student_id', $student->id)
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'Anda sudah terdaftar di kelas ini.'], 422);
        }

        Enrollment::create([
            'course_id' => $course->id,
            'student_id' => $student->id,
            'enrolled_at' => now(),
        ]);

        ActivityLog::record($student->id, 'course.join', "{$student->name} bergabung ke kelas '{$course->title}'.", Course::class, $course->id);

        return response()->json([
            'message' => "Berhasil bergabung ke kelas {$course->title}.",
            'data' => $course->load(['teacher:id,name', 'category:id,name']),
        ], 201);
    }

    public function students(Request $request, Course $course): JsonResponse
    {
        $user = $request->user();
        if ($user->isTeacher() && $course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $students = $course->students()
            ->select('users.id', 'users.name', 'users.email', 'users.is_active')
            ->orderBy('users.name')
            ->get();

        return response()->json(['data' => $students]);
    }
}
