<?php

namespace App\Services\Parsers;

use App\Contracts\ReviewParserInterface;
use App\Models\RestaurantSource;

class YandexMapsParser implements ReviewParserInterface
{
    public function parse(RestaurantSource $source): array
    {
        /*
         * ВРЕМЕННАЯ ЗАГЛУШКА.
         *
         * Здесь специально изолирована логика парсинга Яндекс.Карт.
         *
         * Когда понадобится реальный парсинг, нужно будет заменить только тело
         * этого метода parse().
         *
         * Остальные файлы менять не нужно:
         * - routes/api.php
         * - SourceController
         * - ParserController
         * - RunParserJob
         * - ParserManager
         * - ExternalReview
         * - RestaurantSource
         */

        $limit = max(1, $source->parse_limit);

        $fakeReviews = [
            [
                'text' => 'Хорошее обслуживание, вежливый персонал и вкусная еда.',
            ],
            [
                'text' => 'Ресторан понравился, блюда свежие, атмосфера спокойная.',
            ],
            [
                'text' => 'Долго ждали заказ, но еда была хорошая.',
            ],
            [
                'text' => 'Уютное место, официанты быстро помогли с выбором.',
            ],
            [
                'text' => 'Неплохой ресторан, но обслуживание могло быть быстрее.',
            ],
        ];

        return array_slice($fakeReviews, 0, $limit);
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Добавить источник с source_name = yandex_maps.
2. Запустить парсинг.
3. В external_reviews должны появиться тестовые отзывы.

ГДЕ ПОТОМ ДЕЛАТЬ РЕАЛЬНЫЙ ПАРСИНГ:

Именно здесь.

Пример будущей логики:
1. Получить HTML по $source->source_url.
2. Найти блоки отзывов.
3. Извлечь текст.
4. Вернуть массив:
   [
     ['text' => 'Первый отзыв'],
     ['text' => 'Второй отзыв']
   ]

Важно:
Метод parse() всегда должен возвращать массив отзывов.
*/