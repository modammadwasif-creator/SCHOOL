<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Timetable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TimetableController extends Controller
{
    public function index(Request $request)
    {
        $query = Timetable::query()->orderBy('day')->orderBy('period_no');

        if ($request->filled('class_name')) {
            $query->where('class_name', $request->class_name);
        }

        return response()->json($query->get());
    }

    public function bulk(Request $request)
    {
        $data = $request->validate([
            'class_name' => ['required', 'string', 'max:255'],
            'rows' => ['required', 'array'],
            'rows.*.day' => ['required', 'string', 'max:50'],
            'rows.*.period_no' => ['required', 'integer', 'min:1'],
            'rows.*.subject' => ['required', 'string', 'max:255'],
            'rows.*.teacher_name' => ['nullable', 'string', 'max:255'],
            'rows.*.start_time' => ['nullable', 'date_format:H:i'],
            'rows.*.end_time' => ['nullable', 'date_format:H:i'],
        ]);

        DB::transaction(function () use ($data) {
            Timetable::where('class_name', $data['class_name'])->delete();

            foreach ($data['rows'] as $row) {
                Timetable::create([
                    'class_name' => $data['class_name'],
                    'day' => $row['day'],
                    'period_no' => $row['period_no'],
                    'subject' => $row['subject'],
                    'teacher_name' => $row['teacher_name'] ?? null,
                    'start_time' => $row['start_time'] ?? null,
                    'end_time' => $row['end_time'] ?? null,
                ]);
            }
        });

        return response()->json(['message' => 'Timetable save ho gaya.']);
    }
}