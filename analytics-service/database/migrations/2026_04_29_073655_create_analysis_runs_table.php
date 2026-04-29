<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('analysis_runs', function (Blueprint $table) {
            $table->id();

            // null означает пересчёт всех ресторанов.
            $table->unsignedBigInteger('restaurant_id')->nullable();

            // pending / running / completed / failed
            $table->string('status')->default('pending');

            $table->unsignedInteger('restaurants_processed')->default(0);
            $table->unsignedInteger('reviews_processed')->default(0);

            $table->text('error_message')->nullable();

            $table->timestamp('started_at')->nullable();
            $table->timestamp('finished_at')->nullable();

            $table->timestamps();

            $table->index('restaurant_id');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('analysis_runs');
    }
};

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. После migrate проверить:

   docker compose exec db mysql -ularavel -psecret reviews_services_db -e "DESCRIBE analysis_runs;"

2. При POST /api/analytics/recalculate должна появляться запись
   со статусом pending.
*/