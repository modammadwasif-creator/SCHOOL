<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ClassUpdate extends Model
{
    protected $fillable = [
        'class_name', 'category', 'subject', 'details', 'update_date',
    ];

    protected function casts(): array
    {
        return [
            'update_date' => 'date',
        ];
    }
}