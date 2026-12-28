<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Timetable extends Model
{
    protected $fillable = [
        'class_name', 'day', 'period_no', 'subject',
        'teacher_name', 'start_time', 'end_time',
    ];
}