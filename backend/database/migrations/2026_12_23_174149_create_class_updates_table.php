<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('class_updates', function (Blueprint $table) {
            $table->id();
            $table->string('class_name');
            $table->string('category')->default('announcements');
            $table->string('subject')->nullable();
            $table->text('details');
            $table->date('update_date');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('class_updates');
    }
};