<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Course;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class PublicController extends Controller
{
    public function landingData(): JsonResponse
    {
        $courses = Course::with(['teacher:id,name', 'category:id,name,slug'])
            ->withCount(['enrollments', 'materials'])
            ->where('is_published', true)
            ->latest()
            ->take(6)
            ->get();

        $categories = Category::withCount('courses')->orderBy('name')->get();

        return response()->json([
            'stats' => [
                'total_courses' => Course::where('is_published', true)->count(),
                'total_teachers' => User::where('role', 'teacher')->where('is_active', true)->count(),
                'total_students' => User::where('role', 'student')->where('is_active', true)->count(),
            ],
            'courses' => $courses,
            'categories' => $categories,
        ]);
    }
}
