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
        Schema::create('ingredients_allergens', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('id_allergen');
            $table->unsignedBigInteger('id_ingredients');

            $table->foreign('id_allergen')->references('id')->on('allergens');
            $table->foreign('id_ingredients')->references('id')->on('ingredients');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ingredients_allergens');
    }
};
