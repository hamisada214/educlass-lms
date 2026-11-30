<?php

namespace Tests\Feature;

use App\Models\Assignment;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LmsSecurityAndFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_cannot_access_teacher_or_admin_dashboard(): void
    {
        $student = User::factory()->create(['role' => 'student']);

        $this->actingAs($student, 'sanctum')
            ->getJson('/api/dashboard/teacher')
            ->assertStatus(403);

        $this->actingAs($student, 'sanctum')
            ->getJson('/api/dashboard/admin')
            ->assertStatus(403);
    }

    public function test_teacher_cannot_edit_another_teachers_course(): void
    {
        $teacherA = User::factory()->create(['role' => 'teacher']);
        $teacherB = User::factory()->create(['role' => 'teacher']);

        $course = Course::create([
            'teacher_id' => $teacherA->id,
            'title' => 'Kelas Pengajar A',
            'description' => 'Deskripsi kelas A',
            'course_code' => 'AAA-111',
        ]);

        $this->actingAs($teacherB, 'sanctum')
            ->putJson("/api/courses/{$course->id}", ['title' => 'Diubah oleh B'])
            ->assertStatus(403);
    }

    public function test_student_can_join_by_code_submit_assignment_and_receive_grade(): void
    {
        $teacher = User::factory()->create(['role' => 'teacher']);
        $student = User::factory()->create(['role' => 'student']);

        $course = Course::create([
            'teacher_id' => $teacher->id,
            'title' => 'Pemrograman Web',
            'description' => 'Belajar React dan Laravel',
            'course_code' => 'WEB-999',
        ]);

        // Student joins by code
        $this->actingAs($student, 'sanctum')
            ->postJson('/api/courses/join', ['course_code' => 'WEB-999'])
            ->assertStatus(201);

        // Teacher creates assignment
        $assignRes = $this->actingAs($teacher, 'sanctum')
            ->postJson("/api/courses/{$course->id}/assignments", [
                'title' => 'Tugas Akhir',
                'description' => 'Buat aplikasi CRUD',
                'due_date' => now()->addDays(3)->toDateTimeString(),
                'max_score' => 100,
            ])
            ->assertStatus(201);

        $assignmentId = $assignRes->json('data.id');

        // Student submits assignment
        $subRes = $this->actingAs($student, 'sanctum')
            ->postJson("/api/assignments/{$assignmentId}/submit", [
                'answer_text' => 'Jawaban tugas akhir saya.',
            ])
            ->assertStatus(201);

        $submissionId = $subRes->json('data.id');

        // Teacher grades submission
        $this->actingAs($teacher, 'sanctum')
            ->postJson("/api/submissions/{$submissionId}/grade", [
                'score' => 95,
                'feedback' => 'Sangat baik!',
            ])
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'graded');
    }
}
