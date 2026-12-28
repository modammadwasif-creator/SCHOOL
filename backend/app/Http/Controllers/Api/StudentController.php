<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class StudentController extends Controller
{
    public function index(Request $request)
    {
        $query = Student::query()->latest();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('father_name', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('student_code', 'like', "%{$search}%");
            });
        }

        if ($request->filled('class_name')) {
            $query->where('class_name', $request->class_name);
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'father_name' => ['nullable', 'string', 'max:255'],
            'class_name' => ['required', 'string', 'max:255'],
            'section' => ['nullable', 'string', 'max:50'],
            'roll_no' => ['nullable', 'string', 'max:50'],
            'date_of_birth' => ['nullable', 'date'],
            'gender' => ['nullable', 'string', 'max:20'],
            'phone' => ['nullable', 'string', 'max:30'],
            'campus' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string'],
            'message' => ['nullable', 'string'],
            'photo' => ['nullable', 'image', 'max:4096'],
            'admission_date' => ['nullable', 'date'],
        ]);

        if ($request->hasFile('photo')) {
            $data['photo_path'] = $request->file('photo')->store('students', 'public');
        }
        unset($data['photo']);

        $data['student_code'] = 'TCMA-'.now()->year.'-'.Str::upper(Str::random(6));
        $data['admission_date'] = $data['admission_date'] ?? now()->toDateString();
        $data['status'] = 'active';

        $student = Student::create($data);

        return response()->json($student, 201);
    }

    public function lookup(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string'],
            'father_name' => ['required', 'string'],
            'phone' => ['required', 'string'],
        ]);

        $student = Student::where('name', $data['name'])
            ->where('father_name', $data['father_name'])
            ->where('phone', $data['phone'])
            ->first();

        if (! $student) {
            return response()->json(['message' => 'Student nahi mila.'], 404);
        }

        return response()->json($student);
    }

    public function destroy(Student $student)
    {
        $student->delete();

        return response()->json(['message' => 'Student delete ho gaya.']);
    }
}