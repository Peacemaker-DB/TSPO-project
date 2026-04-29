<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('analysis_criteria', function (Blueprint $table) {
            $table->id();

            // Название критерия, например "Хорошее обслуживание".
            $table->string('name');

            // JSON-массив ключевых слов:
            // ["обслуживание", "официант", "персонал"]
            $table->json('keywords');

            // positive / negative
            $table->string('type');

            // Вес критерия.
            // Например: 0.5, 1.0, 2.0.
            $table->decimal('weight', 8, 2)->default(1.00);

            // Если false, критерий не участвует в анализе.
            $table->boolean('is_active')->default(true);

            $table->timestamps();

            $table->index('type');
            $table->index('is_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('analysis_criteria');
    }
};

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Запустить миграции:

   docker compose exec analytics-service php artisan migrate

2. Проверить таблицу:

   docker compose exec db mysql -ularavel -psecret reviews_services_db -e "DESCRIBE analysis_criteria;"

3. В таблице должны быть:
   id, name, keywords, type, weight, is_active, created_at, updated_at.
*/