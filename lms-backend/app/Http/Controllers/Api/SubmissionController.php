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

class SubmissionController extends Controller
{
    public function indexByAssignment(Request $request, Assignment $assignment): JsonResponse
    {
        $user = $request->user();
        if ($user->isTeacher() && $assignment->course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $submissions = $assignment->submissions()
            ->with(['student:id,name,email', 'grader:id,name'])
            ->latest('submitted_at')
            ->get();

        return response()->json([
            'assignment' => $assignment->load('course:id,title'),
            'data' => $submissions,
        ]);
    }

    public function submit(Request $request, Assignment $assignment): JsonResponse
    {
        $student = $request->user();
        if (!$assignment->course->enrollments()->where('student_id', $student->id)->exists()) {
            return response()->json(['message' => 'Anda tidak terdaftar di kelas ini.'], 403);
        }

        $validated = $request->validate([
            'answer_text' => ['nullable', 'string'],
            'file' => ['nullable', 'file', 'mimes:pdf,doc,docx,ppt,pptx,zip,rar,png,jpg,jpeg,txt', 'max:15360'],
        ]);

        if (empty($validated['answer_text']) && !$request->hasFile('file')) {
            return response()->json(['message' => 'Harap isi jawaban teks atau unggah file jawaban.'], 422);
        }

        $existing = Submission::where('assignment_id', $assignment->id)
            ->where('student_id', $student->id)
            ->first();

        if ($existing && $existing->status === 'graded') {
            return response()->json(['message' => 'Tugas yang sudah dinilai tidak dapat diubah.'], 422);
        }

        $filePath = $existing?->file_path;
        $fileName = $existing?->file_name;

        if ($request->hasFile('file')) {
            if ($filePath) {
                Storage::disk('public')->delete($filePath);
            }
            $uploaded = $request->file('file');
            $filePath = $uploaded->store("submissions/assignment_{$assignment->id}", 'public');
            $fileName = $uploaded->getClientOriginalName();
        }

        $isLate = now()->greaterThan($assignment->due_date);
        $status = $isLate ? 'late' : 'submitted';

        $submission = Submission::updateOrCreate(
            ['assignment_id' => $assignment->id, 'student_id' => $student->id],
            [
                'answer_text' => $validated['answer_text'] ?? $existing?->answer_text,
                'file_path' => $filePath,
                'file_name' => $fileName,
                'submitted_at' => now(),
                'status' => $status,
            ]
        );

        ActivityLog::record(
            $student->id,
            'submission.create',
            "{$student->name} mengumpulkan tugas '{$assignment->title}'.",
            Course::class,
            $assignment->course_id
        );

        return response()->json([
            'message' => $isLate ? 'Tugas berhasil dikumpulkan (Terlambat).' : 'Tugas berhasil dikumpulkan.',
            'data' => $submission,
        ], 201);
    }

    public function grade(Request $request, Submission $submission): JsonResponse
    {
        $user = $request->user();
        $course = $submission->assignment->course;

        if ($user->isTeacher() && $course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Anda hanya dapat menilai tugas di kelas Anda sendiri.'], 403);
        }

        $maxScore = $submission->assignment->max_score ?? 100;

        $validated = $request->validate([
            'score' => ['required', 'numeric', 'min:0', "max:{$maxScore}"],
            'feedback' => ['nullable', 'string'],
        ]);

        $submission->update([
            'score' => $validated['score'],
            'feedback' => $validated['feedback'] ?? null,
            'status' => 'graded',
            'graded_at' => now(),
            'graded_by' => $user->id,
        ]);

        ActivityLog::record(
            $user->id,
            'submission.grade',
            "{$user->name} memberi nilai {$validated['score']} pada tugas '{$submission->assignment->title}' milik {$submission->student->name}.",
            Course::class,
            $course->id
        );

        return response()->json([
            'message' => 'Nilai dan feedback berhasil disimpan.',
            'data' => $submission->load(['student:id,name,email', 'grader:id,name']),
        ]);
    }

    public function myGrades(Request $request): JsonResponse
    {
        $student = $request->user();

        $submissions = Submission::with([
            'assignment:id,course_id,title,due_date,max_score',
            'assignment.course:id,title,course_code',
            'grader:id,name',
        ])
            ->where('student_id', $student->id)
            ->latest('submitted_at')
            ->get();

        return response()->json(['data' => $submissions]);
    }

    public function download(Request $request, Submission $submission): StreamedResponse|JsonResponse
    {
        $user = $request->user();
        $course = $submission->assignment->course;

        if ($user->isStudent() && $submission->student_id !== $user->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }
        if ($user->isTeacher() && $course->teacher_id !== $user->id) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }
        if (!$submission->file_path || !Storage::disk('public')->exists($submission->file_path)) {
            return response()->json(['message' => 'File jawaban tidak tersedia.'], 404);
        }

        return Storage::disk('public')->download($submission->file_path, $submission->file_name);
    }
}
