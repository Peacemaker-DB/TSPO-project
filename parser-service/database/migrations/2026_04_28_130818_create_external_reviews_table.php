<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('external_reviews', function (Blueprint $table) {
            $table->id();

            // id ресторана из монолита.
            $table->unsignedBigInteger('restaurant_id');

            // yandex_maps / otzovik
            $table->string('source_name');

            // URL источника, откуда был получен отзыв.
            $table->text('source_url');

            // Текст отзыва. Это главное поле для дальнейшей аналитики.
            $table->text('text');

            // hash нормализованного оригинального текста.
            // Нужен, чтобы не сохранять одинаковые отзывы повторно.
            $table->char('original_text_hash', 64);

            $table->timestamp('parsed_at');

            $table->timestamps();

            $table->index('restaurant_id');
            $table->index('source_name');
            $table->index('parsed_at');

            $table->unique(
                ['restaurant_id', 'source_name', 'original_text_hash'],
                'external_reviews_unique_hash'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('external_reviews');
    }
};

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. После migrate проверить:
   docker compose exec db mysql -ularavel -psecret reviews_services_db -e "DESCRIBE external_reviews;"

2. Поле original_text_hash должно быть char(64).

3. Повторный парсинг одного и того же текста не должен создавать дубль.
*/