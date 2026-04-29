<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('review_analysis_results', function (Blueprint $table) {
            $table->id();

            $table->foreignId('analysis_run_id')
                ->constrained('analysis_runs')
                ->cascadeOnDelete();

            $table->unsignedBigInteger('restaurant_id');

            // internal / external
            $table->string('review_source');

            // id внутреннего отзыва из монолита или id внешнего отзыва из external_reviews.
            $table->unsignedBigInteger('review_source_id');

            $table->foreignId('criterion_id')
                ->constrained('analysis_criteria')
                ->cascadeOnDelete();

            // Оценка по критерию от 0 до 100.
            $table->unsignedTinyInteger('score');

            // positive / neutral / negative
            $table->string('sentiment');

            $table->timestamps();

            $table->index('restaurant_id');
            $table->index('review_source');
            $table->index('review_source_id');
            $table->index('sentiment');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('review_analysis_results');
    }
};

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. После migrate проверить:

   docker compose exec db mysql -ularavel -psecret reviews_services_db -e "DESCRIBE review_analysis_results;"

2. После пересчёта аналитики здесь должны появиться результаты:
   один отзыв × один критерий = одна строка.
*/