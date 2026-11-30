<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Assignment extends Model
{
    use HasFactory;

    protected $fillable = [
        'course_id',
        'title',
        'description',
        'instruction_file_path',
        'instruction_file_name',
        'due_date',
        'max_score',
    ];

    protected $appends = ['instruction_file_url'];

    protected function casts(): array
    {
        return [
            'due_date' => 'datetime',
            'max_score' => 'integer',
        ];
    }

    public function getInstructionFileUrlAttribute(): ?string
    {
        return $this->instruction_file_path ? asset('storage/' . $this->instruction_file_path) : null;
    }

    public function course()
    {
        return $this->belongsTo(Course::class);
    }

    public function submissions()
    {
        return $this->hasMany(Submission::class);
    }
}
