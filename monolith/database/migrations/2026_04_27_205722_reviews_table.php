<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();

            // Ресторан, к которому относится внутренний отзыв.
            // Таблица ресторанов в проекте называется restaurant, не restaurants.
            $table->foreignId('restaurant_id')
                ->constrained('restaurant')
                ->cascadeOnDelete();

            // Пользователь-клиент, который оставил отзыв.
            // nullable нужен на случай, если позже появятся отзывы без привязки к пользователю.
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // Основное поле, которое дальше будет анализироваться NLP-сервисом.
            $table->text('text');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Запустить миграции:
   docker compose exec app php artisan migrate

2. Проверить, что в MySQL появилась таблица reviews.

3. Таблица должна содержать поля:
   id, restaurant_id, user_id, text, created_at, updated_at.

4. Важно:
   restaurant_id ссылается на таблицу restaurant, потому что в текущем монолите
   таблица ресторанов называется именно restaurant в единственном числе.
*/