<?php

namespace App\Services\Parsers;

use App\Contracts\ReviewParserInterface;
use App\Models\RestaurantSource;

class OtzovikParser implements ReviewParserInterface
{
    public function parse(RestaurantSource $source): array
    {
        /*
         * ВРЕМЕННАЯ ЗАГЛУШКА.
         *
         * Здесь изолирована логика парсинга Отзовика.
         * Для реального варианта нужно будет заменить только этот метод.
         */

        $limit = max(1, $source->parse_limit);

        $fakeReviews = [
            [
                'text' => 'Очень понравилась кухня, порции большие, обслуживание приятное.',
            ],
            [
                'text' => 'Было шумно, но блюда вкусные.',
            ],
            [
                'text' => 'Не понравилось ожидание, заказ готовили слишком долго.',
            ],
            [
                'text' => 'Хорошее место для ужина, персонал внимательный.',
            ],
            [
                'text' => 'Средний ресторан, ничего плохого, но и ничего особенного.',
            ],
        ];

        return array_slice($fakeReviews, 0, $limit);
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Добавить источник с source_name = otzovik.
2. Запустить парсинг.
3. В external_reviews должны появиться тестовые отзывы.

ГДЕ ПОТОМ ДЕЛАТЬ РЕАЛЬНЫЙ ПАРСИНГ:

Именно здесь.

Будущий реальный parser должен:
1. Взять $source->source_url.
2. Получить страницу.
3. Извлечь тексты отзывов.
4. Вернуть массив:
   [
     ['text' => '...'],
     ['text' => '...']
   ]

Остальные части Parser Service менять не нужно.
*/