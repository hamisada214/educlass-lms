<?php

use App\Http\Controllers\Api\Admin\UserManagementController;
use App\Http\Controllers\Api\AssignmentController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\MaterialController;
use App\Http\Controllers\Api\PublicController;
use App\Http\Controllers\Api\SubmissionController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('/public/landing', [PublicController::class, 'landingData']);
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);

// Authenticated routes (Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Categories (readable by all authenticated users)
    Route::get('/categories', [CategoryController::class, 'index']);

    // Role-specific Dashboards
    Route::get('/dashboard/admin', [DashboardController::class, 'admin'])->middleware('role:admin');
    Route::get('/dashboard/teacher', [DashboardController::class, 'teacher'])->middleware('role:teacher');
    Route::get('/dashboard/student', [DashboardController::class, 'student'])->middleware('role:student');

    // Admin Management Routes
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/users', [UserManagementController::class, 'index']);
        Route::post('/users', [UserManagementController::class, 'store']);
        Route::put('/users/{user}', [UserManagementController::class, 'update']);
        Route::delete('/users/{user}', [UserManagementController::class, 'destroy']);
        Route::get('/activities', [UserManagementController::class, 'activities']);

        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{category}', [CategoryController::class, 'update']);
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);
    });

    // Courses
    Route::get('/courses', [CourseController::class, 'index']);
    Route::get('/courses/{course}', [CourseController::class, 'show']);

    Route::middleware('role:student')->group(function () {
        Route::post('/courses/join', [CourseController::class, 'joinByCode']);
        Route::post('/materials/{material}/complete', [MaterialController::class, 'toggleComplete']);
        Route::post('/assignments/{assignment}/submit', [SubmissionController::class, 'submit']);
        Route::get('/my-grades', [SubmissionController::class, 'myGrades']);
    });

    Route::middleware('role:admin,teacher')->group(function () {
        Route::post('/courses', [CourseController::class, 'store']);
        Route::post('/courses/{course}', [CourseController::class, 'update']); // supports multipart/form-data
        Route::put('/courses/{course}', [CourseController::class, 'update']);
        Route::delete('/courses/{course}', [CourseController::class, 'destroy']);
        Route::get('/courses/{course}/students', [CourseController::class, 'students']);

        // Materials CRUD
        Route::post('/courses/{course}/materials', [MaterialController::class, 'store']);
        Route::post('/materials/{material}', [MaterialController::class, 'update']);
        Route::put('/materials/{material}', [MaterialController::class, 'update']);
        Route::delete('/materials/{material}', [MaterialController::class, 'destroy']);

        // Assignments CRUD
        Route::post('/courses/{course}/assignments', [AssignmentController::class, 'store']);
        Route::post('/assignments/{assignment}', [AssignmentController::class, 'update']);
        Route::put('/assignments/{assignment}', [AssignmentController::class, 'update']);
        Route::delete('/assignments/{assignment}', [AssignmentController::class, 'destroy']);

        // Submissions & Grading
        Route::get('/assignments/{assignment}/submissions', [SubmissionController::class, 'indexByAssignment']);
        Route::post('/submissions/{submission}/grade', [SubmissionController::class, 'grade']);
    });

    // Shared Course Content & Downloads (authorization checked inside controller)
    Route::get('/courses/{course}/materials', [MaterialController::class, 'index']);
    Route::get('/materials/{material}/download', [MaterialController::class, 'download']);
    Route::get('/courses/{course}/assignments', [AssignmentController::class, 'index']);
    Route::get('/assignments/{assignment}/download', [AssignmentController::class, 'downloadInstruction']);
    Route::get('/submissions/{submission}/download', [SubmissionController::class, 'download']);
});
