<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Assignment;
use App\Models\Course;
use App\Models\Submission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AssignmentController extends Controller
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

        $assignments = $course->assignments()->withCount('submissions')->get();

        if ($user->isStudent()) {
            $submissions = Submission::where('student_id', $user->id)
                ->whereIn('assignment_id', $assignments->pluck('id'))
                ->get()
                ->keyBy('assignment_id');

            $assignments->each(function ($assignment) use ($submissions) {
                $sub = $submissions->get($assignment->id);
                $assignment->my_submission = $sub;
                $assignment->computed_status = $sub ? $sub->status : 'not_submitted';
            });
        }

        return response()->json(['data' => $assignments]);
    }

    public function store(Request $request, Course $course): JsonResponse
    {
        $user = $request->user();
        if ($user->isTeacher() && $course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Anda hanya dapat membuat tugas pada kelas Anda sendiri.'], 403);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'due_date' => ['required', 'date'],
            'max_score' => ['sometimes', 'integer', 'min:1', 'max:1000'],
            'instruction_file' => ['nullable', 'file', 'mimes:pdf,doc,docx,ppt,pptx,zip,txt', 'max:15360'],
        ]);

        $filePath = null;
        $fileName = null;
        if ($request->hasFile('instruction_file')) {
            $uploaded = $request->file('instruction_file');
            $filePath = $uploaded->store("assignments/course_{$course->id}", 'public');
            $fileName = $uploaded->getClientOriginalName();
        }

        $assignment = Assignment::create([
            'course_id' => $course->id,
            'title' => $validated['title'],
            'description' => $validated['description'],
            'due_date' => $validated['due_date'],
            'max_score' => $validated['max_score'] ?? 100,
            'instruction_file_path' => $filePath,
            'instruction_file_name' => $fileName,
        ]);

        ActivityLog::record($user->id, 'assignment.create', "{$user->name} membuat tugas '{$assignment->title}' di kelas '{$course->title}'.", Course::class, $course->id);

        return response()->json(['message' => 'Tugas berhasil dibuat.', 'data' => $assignment], 201);
    }

    public function update(Request $request, Assignment $assignment): JsonResponse
    {
        $user = $request->user();
        if ($user->isTeacher() && $assignment->course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string'],
            'due_date' => ['sometimes', 'required', 'date'],
            'max_score' => ['sometimes', 'integer', 'min:1', 'max:1000'],
            'instruction_file' => ['nullable', 'file', 'mimes:pdf,doc,docx,ppt,pptx,zip,txt', 'max:15360'],
        ]);

        if ($request->hasFile('instruction_file')) {
            if ($assignment->instruction_file_path) {
                Storage::disk('public')->delete($assignment->instruction_file_path);
            }
            $uploaded = $request->file('instruction_file');
            $validated['instruction_file_path'] = $uploaded->store("assignments/course_{$assignment->course_id}", 'public');
            $validated['instruction_file_name'] = $uploaded->getClientOriginalName();
        }

        $assignment->update($validated);

        return response()->json(['message' => 'Tugas berhasil diperbarui.', 'data' => $assignment]);
    }

    public function destroy(Request $request, Assignment $assignment): JsonResponse
    {
        $user = $request->user();
        if ($user->isTeacher() && $assignment->course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        if ($assignment->instruction_file_path) {
            Storage::disk('public')->delete($assignment->instruction_file_path);
        }

        $assignment->delete();

        return response()->json(['message' => 'Tugas berhasil dihapus.']);
    }

    public function downloadInstruction(Request $request, Assignment $assignment): StreamedResponse|JsonResponse
    {
        if (!$assignment->instruction_file_path || !Storage::disk('public')->exists($assignment->instruction_file_path)) {
            return response()->json(['message' => 'File instruksi tidak ditemukan.'], 404);
        }

        return Storage::disk('public')->download($assignment->instruction_file_path, $assignment->instruction_file_name);
    }
}
