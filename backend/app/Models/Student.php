<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    protected $fillable = [
        'student_code', 'name', 'father_name', 'class_name', 'section',
        'roll_no', 'date_of_birth', 'gender', 'phone', 'campus',
        'address', 'message', 'photo_path', 'admission_date', 'status',
    ];

    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'admission_date' => 'date',
        ];
    }
}