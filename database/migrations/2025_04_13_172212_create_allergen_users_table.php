<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('allergen_users', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('id_allergen');
            $table->unsignedBigInteger('id_user');

            $table->foreign('id_allergen')->references('id')->on('allergens');
            $table->foreign('id_user')->references('id')->on('users');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('allergen_users');
    }
};
