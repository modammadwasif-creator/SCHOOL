<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ClassUpdate;
use App\Models\Student;
use App\Models\Timetable;

class DashboardController extends Controller
{
    public function index()
    {
        return response()->json([
            'total_students' => Student::count(),
            'total_updates' => ClassUpdate::count(),
            'total_timetable_rows' => Timetable::count(),
            'recent_students' => Student::latest()->take(5)->get(),
            'recent_updates' => ClassUpdate::latest('update_date')->take(5)->get(),
        ]);
    }
}