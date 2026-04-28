<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('parser_runs', function (Blueprint $table) {
            $table->id();

            // null означает запуск по всем активным источникам.
            $table->unsignedBigInteger('restaurant_id')->nullable();

            // pending / running / completed / failed
            $table->string('status')->default('pending');

            $table->unsignedInteger('sources_processed')->default(0);
            $table->unsignedInteger('reviews_found')->default(0);
            $table->unsignedInteger('reviews_saved')->default(0);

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
        Schema::dropIfExists('parser_runs');
    }
};

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. После migrate проверить:
   docker compose exec db mysql -ularavel -psecret reviews_services_db -e "DESCRIBE parser_runs;"

2. Таблица нужна, чтобы видеть состояние запуска парсинга:
   pending, running, completed, failed.

3. При POST /api/run должна появляться новая запись со статусом pending.
*/