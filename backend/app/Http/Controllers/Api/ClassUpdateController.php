<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ClassUpdate;
use Illuminate\Http\Request;

class ClassUpdateController extends Controller
{
    public function index(Request $request)
    {
        $query = ClassUpdate::query()->latest('update_date');

        if ($request->filled('class_name')) {
            $query->where('class_name', $request->class_name);
        }

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'class_name' => ['required', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:100'],
            'subject' => ['nullable', 'string', 'max:255'],
            'details' => ['required', 'string'],
            'update_date' => ['nullable', 'date'],
        ]);

        $data['category'] = $data['category'] ?? 'announcements';
        $data['update_date'] = $data['update_date'] ?? now()->toDateString();

        return response()->json(ClassUpdate::create($data), 201);
    }

    public function update(Request $request, ClassUpdate $classUpdate)
    {
        $data = $request->validate([
            'class_name' => ['sometimes', 'string', 'max:255'],
            'category' => ['sometimes', 'string', 'max:100'],
            'subject' => ['nullable', 'string', 'max:255'],
            'details' => ['sometimes', 'string'],
            'update_date' => ['sometimes', 'date'],
        ]);

        $classUpdate->update($data);

        return response()->json($classUpdate);
    }

    public function destroy(ClassUpdate $classUpdate)
    {
        $classUpdate->delete();

        return response()->json(['message' => 'Update delete ho gaya.']);
    }
}