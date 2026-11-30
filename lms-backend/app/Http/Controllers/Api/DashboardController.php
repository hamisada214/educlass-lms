<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Assignment;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Material;
use App\Models\MaterialCompletion;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function admin(): JsonResponse
    {
        return response()->json([
            'stats' => [
                'total_teachers' => User::where('role', 'teacher')->count(),
                'total_students' => User::where('role', 'student')->count(),
                'total_courses' => Course::count(),
                'total_materials' => Material::count(),
            ],
            'recent_users' => User::latest()->take(6)->get(['id', 'name', 'email', 'role', 'is_active', 'created_at']),
            'recent_courses' => Course::with(['teacher:id,name', 'category:id,name'])
                ->withCount(['enrollments', 'materials'])
                ->latest()
                ->take(6)
                ->get(),
            'recent_activities' => ActivityLog::with('user:id,name,role')
                ->latest()
                ->take(10)
                ->get(),
        ]);
    }

    public function teacher(Request $request): JsonResponse
    {
        $teacherId = $request->user()->id;
        $courseIds = Course::where('teacher_id', $teacherId)->pluck('id');

        $totalStudents = Enrollment::whereIn('course_id', $courseIds)
            ->distinct('student_id')
            ->count('student_id');

        $totalMaterials = Material::whereIn('course_id', $courseIds)->count();
        $assignmentIds = Assignment::whereIn('course_id', $courseIds)->pluck('id');
        $totalAssignments = $assignmentIds->count();

        $ungradedCount = Submission::whereIn('assignment_id', $assignmentIds)
            ->whereIn('status', ['submitted', 'late'])
            ->count();

        $courses = Course::with('category:id,name')
            ->withCount(['enrollments', 'materials', 'assignments'])
            ->where('teacher_id', $teacherId)
            ->latest()
            ->get();

        $recentActivities = ActivityLog::with('user:id,name,role')
            ->where(function ($q) use ($teacherId, $courseIds) {
                $q->where('user_id', $teacherId)
                  ->orWhere(function ($sub) use ($courseIds) {
                      $sub->where('subject_type', Course::class)
                          ->whereIn('subject_id', $courseIds);
                  });
            })
            ->latest()
            ->take(10)
            ->get();

        return response()->json([
            'stats' => [
                'total_courses' => $courseIds->count(),
                'total_students' => $totalStudents,
                'total_materials' => $totalMaterials,
                'total_assignments' => $totalAssignments,
                'ungraded_submissions' => $ungradedCount,
            ],
            'courses' => $courses,
            'recent_activities' => $recentActivities,
        ]);
    }

    public function student(Request $request): JsonResponse
    {
        $student = $request->user();
        $enrolledCourseIds = $student->enrollments()->pluck('course_id');

        $courses = Course::with(['teacher:id,name', 'category:id,name'])
            ->withCount(['materials', 'assignments'])
            ->whereIn('id', $enrolledCourseIds)
            ->latest()
            ->get()
            ->map(function ($course) use ($student) {
                $completedCount = MaterialCompletion::where('student_id', $student->id)
                    ->whereHas('material', fn ($q) => $q->where('course_id', $course->id))
                    ->count();
                $course->completed_materials_count = $completedCount;
                $course->progress_percent = $course->materials_count > 0
                    ? (int) round(($completedCount / $course->materials_count) * 100)
                    : 0;
                return $course;
            });

        $assignments = Assignment::with('course:id,title')
            ->whereIn('course_id', $enrolledCourseIds)
            ->get();

        $submissionsByAssignment = Submission::where('student_id', $student->id)
            ->whereIn('assignment_id', $assignments->pluck('id'))
            ->get()
            ->keyBy('assignment_id');

        $unsubmittedCount = 0;
        $gradedCount = 0;
        $upcomingDeadlines = [];

        foreach ($assignments as $assignment) {
            $sub = $submissionsByAssignment->get($assignment->id);
            if (!$sub) {
                $unsubmittedCount++;
                if ($assignment->due_date->isFuture()) {
                    $upcomingDeadlines[] = [
                        'id' => $assignment->id,
                        'course_id' => $assignment->course_id,
                        'course_title' => $assignment->course->title,
                        'title' => $assignment->title,
                        'due_date' => $assignment->due_date->toISOString(),
                        'status' => 'not_submitted',
                    ];
                }
            } elseif ($sub->status === 'graded') {
                $gradedCount++;
            }
        }

        usort($upcomingDeadlines, fn ($a, $b) => strcmp($a['due_date'], $b['due_date']));
        $upcomingDeadlines = array_slice($upcomingDeadlines, 0, 5);

        $completedMaterialIds = MaterialCompletion::where('student_id', $student->id)
            ->pluck('material_id')
            ->toArray();

        $recentMaterials = Material::with('course:id,title')
            ->whereIn('course_id', $enrolledCourseIds)
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($m) use ($completedMaterialIds) {
                $m->is_completed = in_array($m->id, $completedMaterialIds, true);
                return $m;
            });

        // Continue Learning: first uncompleted material in enrolled courses
        $continueLearning = Material::with('course:id,title,course_code')
            ->whereIn('course_id', $enrolledCourseIds)
            ->whereNotIn('id', $completedMaterialIds)
            ->orderBy('order_index')
            ->orderBy('created_at')
            ->first();

        return response()->json([
            'student_name' => $student->name,
            'stats' => [
                'enrolled_courses' => $enrolledCourseIds->count(),
                'unsubmitted_assignments' => $unsubmittedCount,
                'graded_assignments' => $gradedCount,
            ],
            'courses' => $courses,
            'recent_materials' => $recentMaterials,
            'upcoming_deadlines' => $upcomingDeadlines,
            'continue_learning' => $continueLearning,
        ]);
    }
}
