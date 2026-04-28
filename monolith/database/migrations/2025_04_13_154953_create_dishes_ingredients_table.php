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
        Schema::create('dishes_ingredients', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('id_dishes');
            $table->unsignedBigInteger('id_ingredients');

            $table->foreign('id_dishes')->references('id')->on('dishes');
            $table->foreign('id_ingredients')->references('id')->on('ingredients');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('dishes_ingredients');
    }
};
