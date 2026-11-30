<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Course;
use App\Models\Material;
use App\Models\MaterialCompletion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MaterialController extends Controller
{
    public function index(Request $request, Course $course): JsonResponse
    {
        $user = $request->user();
        if ($user->isTeacher() && $course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }
        if ($user->isStudent() && !$course->enrollments()->where('student_id', $user->id)->exists()) {
            return response()->json(['message' => 'Anda belum bergabung pada kelas ini.'], 403);
        }

        $materials = $course->materials()->get();
        if ($user->isStudent()) {
            $completedIds = $user->materialCompletions()->pluck('material_id')->toArray();
            $materials->each(fn ($m) => $m->is_completed = in_array($m->id, $completedIds, true));
        }

        return response()->json(['data' => $materials]);
    }

    public function store(Request $request, Course $course): JsonResponse
    {
        $user = $request->user();
        if ($user->isTeacher() && $course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Anda hanya dapat menambah materi pada kelas Anda sendiri.'], 403);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'content' => ['nullable', 'string'],
            'file' => ['nullable', 'file', 'mimes:pdf,ppt,pptx,doc,docx,txt,zip', 'max:15360'],
            'order_index' => ['sometimes', 'integer', 'min:0'],
        ]);

        $filePath = null;
        $fileName = null;
        $fileType = null;

        if ($request->hasFile('file')) {
            $uploaded = $request->file('file');
            $filePath = $uploaded->store("materials/course_{$course->id}", 'public');
            $fileName = $uploaded->getClientOriginalName();
            $fileType = strtolower($uploaded->getClientOriginalExtension());
        }

        $material = Material::create([
            'course_id' => $course->id,
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'content' => $validated['content'] ?? null,
            'file_path' => $filePath,
            'file_name' => $fileName,
            'file_type' => $fileType,
            'order_index' => $validated['order_index'] ?? ($course->materials()->count() + 1),
        ]);

        ActivityLog::record($user->id, 'material.create', "{$user->name} menambahkan materi '{$material->title}' di kelas '{$course->title}'.", Course::class, $course->id);

        return response()->json(['message' => 'Materi berhasil ditambahkan.', 'data' => $material], 201);
    }

    public function update(Request $request, Material $material): JsonResponse
    {
        $user = $request->user();
        if ($user->isTeacher() && $material->course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'content' => ['nullable', 'string'],
            'file' => ['nullable', 'file', 'mimes:pdf,ppt,pptx,doc,docx,txt,zip', 'max:15360'],
            'order_index' => ['sometimes', 'integer', 'min:0'],
        ]);

        if ($request->hasFile('file')) {
            if ($material->file_path) {
                Storage::disk('public')->delete($material->file_path);
            }
            $uploaded = $request->file('file');
            $validated['file_path'] = $uploaded->store("materials/course_{$material->course_id}", 'public');
            $validated['file_name'] = $uploaded->getClientOriginalName();
            $validated['file_type'] = strtolower($uploaded->getClientOriginalExtension());
        }

        $material->update($validated);

        return response()->json(['message' => 'Materi berhasil diperbarui.', 'data' => $material]);
    }

    public function destroy(Request $request, Material $material): JsonResponse
    {
        $user = $request->user();
        if ($user->isTeacher() && $material->course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        if ($material->file_path) {
            Storage::disk('public')->delete($material->file_path);
        }

        $material->delete();

        return response()->json(['message' => 'Materi berhasil dihapus.']);
    }

    public function download(Request $request, Material $material): StreamedResponse|JsonResponse
    {
        $user = $request->user();
        $course = $material->course;

        if ($user->isTeacher() && $course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }
        if ($user->isStudent() && !$course->enrollments()->where('student_id', $user->id)->exists()) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }
        if (!$material->file_path || !Storage::disk('public')->exists($material->file_path)) {
            return response()->json(['message' => 'File materi tidak tersedia.'], 404);
        }

        return Storage::disk('public')->download($material->file_path, $material->file_name);
    }

    public function toggleComplete(Request $request, Material $material): JsonResponse
    {
        $student = $request->user();
        if (!$material->course->enrollments()->where('student_id', $student->id)->exists()) {
            return response()->json(['message' => 'Anda belum bergabung pada kelas ini.'], 403);
        }

        $existing = MaterialCompletion::where('material_id', $material->id)
            ->where('student_id', $student->id)
            ->first();

        if ($existing) {
            $existing->delete();
            return response()->json(['message' => 'Status selesai dibatalkan.', 'is_completed' => false]);
        }

        MaterialCompletion::create([
            'material_id' => $material->id,
            'student_id' => $student->id,
            'completed_at' => now(),
        ]);

        ActivityLog::record($student->id, 'material.complete', "{$student->name} menyelesaikan materi '{$material->title}'.", Course::class, $material->course_id);

        return response()->json(['message' => 'Materi ditandai selesai.', 'is_completed' => true]);
    }
}
