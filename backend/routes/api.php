<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClassUpdateController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\StudentController;
use App\Http\Controllers\Api\TimetableController;
use Illuminate\Support\Facades\Route;

// Public — bina login
Route::post('/login', [AuthController::class, 'login']);
Route::post('/students', [StudentController::class, 'store']);
Route::post('/students/lookup', [StudentController::class, 'lookup']);
Route::get('/class-updates', [ClassUpdateController::class, 'index']);
Route::get('/timetables', [TimetableController::class, 'index']);

// Admin — sirf token ke sath
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/students', [StudentController::class, 'index']);
    Route::delete('/students/{student}', [StudentController::class, 'destroy']);
    Route::post('/class-updates', [ClassUpdateController::class, 'store']);
    Route::put('/class-updates/{classUpdate}', [ClassUpdateController::class, 'update']);
    Route::delete('/class-updates/{classUpdate}', [ClassUpdateController::class, 'destroy']);
    Route::post('/timetables/bulk', [TimetableController::class, 'bulk']);
});