<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('restaurant_sources', function (Blueprint $table) {
            $table->id();

            // id ресторана из монолитной таблицы restaurant.
            // Foreign key физически не ставим, потому что restaurant находится в другой БД.
            $table->unsignedBigInteger('restaurant_id');

            // yandex_maps / otzovik
            $table->string('source_name');

            // Ссылка на страницу ресторана во внешнем источнике.
            $table->text('source_url');

            // Сколько отзывов брать при парсинге.
            $table->unsignedInteger('parse_limit')->default(10);

            // Если false, источник временно не используется.
            $table->boolean('is_active')->default(true);

            $table->timestamp('last_parsed_at')->nullable();

            $table->timestamps();

            $table->index('restaurant_id');
            $table->index('source_name');
            $table->index('is_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('restaurant_sources');
    }
};

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Выполнить миграции:
   docker compose exec parser-service php artisan migrate

2. Проверить таблицу:
   docker compose exec db mysql -ularavel -psecret reviews_services_db -e "DESCRIBE restaurant_sources;"

3. Таблица должна быть создана в БД reviews_services_db.
*/