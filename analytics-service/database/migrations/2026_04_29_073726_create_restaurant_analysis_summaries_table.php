<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('restaurant_analysis_summaries', function (Blueprint $table) {
            $table->id();

            // id ресторана из монолитной таблицы restaurant.
            $table->unsignedBigInteger('restaurant_id')->unique();

            // Итоговая оценка ресторана 0–100.
            $table->decimal('final_score', 5, 2)->default(50.00);

            $table->unsignedInteger('positive_count')->default(0);
            $table->unsignedInteger('neutral_count')->default(0);
            $table->unsignedInteger('negative_count')->default(0);

            $table->unsignedInteger('reviews_count')->default(0);

            $table->timestamp('calculated_at')->nullable();

            $table->timestamps();

            $table->index('final_score');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('restaurant_analysis_summaries');
    }
};

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. После migrate проверить:

   docker compose exec db mysql -ularavel -psecret reviews_services_db -e "DESCRIBE restaurant_analysis_summaries;"

2. После пересчёта аналитики здесь должна появиться итоговая строка ресторана.
*/