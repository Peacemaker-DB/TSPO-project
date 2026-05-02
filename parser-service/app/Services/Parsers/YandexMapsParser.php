<?php

namespace App\Services\Parsers;

use App\Contracts\ReviewParserInterface;
use App\Models\RestaurantSource;
use RuntimeException;
use Symfony\Component\Process\Process;

class YandexMapsParser implements ReviewParserInterface
{
    public function parse(RestaurantSource $source): array
    {
        $scriptPath = base_path('node-parsers/yandex-maps-parser.mjs');

        if (!file_exists($scriptPath)) {
            throw new RuntimeException("Yandex parser script not found: {$scriptPath}");
        }

        $process = new Process([
            'node',
            $scriptPath,
            '--url',
            $source->source_url,
            '--limit',
            (string) $source->parse_limit,
            '--headless',
            'true',
            '--timeout',
            '120000',
        ]);

        $process->setWorkingDirectory(base_path());
        $process->setTimeout(180);
        $process->run();

        if (!$process->isSuccessful()) {
            throw new RuntimeException(
                'Yandex parser failed: ' . trim($process->getErrorOutput())
            );
        }

        $payload = json_decode($process->getOutput(), true);

        if (!is_array($payload) || ($payload['ok'] ?? false) !== true) {
            throw new RuntimeException(
                'Yandex parser returned invalid JSON: ' . mb_substr($process->getOutput(), 0, 500)
            );
        }

        $items = $payload['items'] ?? [];

        return collect($items)
            ->map(function (array $item) {
                $text = trim((string)($item['review_text'] ?? ''));

                if ($text === '') {
                    return null;
                }

                return [
                    'text' => $text,
                    'external_review_id' => $item['external_review_id'] ?? null,
                    'reviewed_at' => $item['reviewed_at'] ?? null,
                    'rating' => $item['rating'] ?? null,
                    'author_name' => $item['author_name'] ?? null,
                ];
            })
            ->filter()
            ->values()
            ->all();
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Этот класс больше не содержит fake-отзывы.

2. Он вызывает Node/Playwright-скрипт:
   node-parsers/yandex-maps-parser.mjs

3. Проверка напрямую:
   docker compose exec parser-service node node-parsers/yandex-maps-parser.mjs --url "ССЫЛКА_НА_ЯНДЕКС_КАРТЫ" --limit 5 --headless true

4. Проверка через Laravel:
   - добавить источник yandex_maps через /admin/review-sources;
   - запустить парсинг;
   - выполнить:
     docker compose exec parser-service php artisan queue:work --once

5. Результат должен появиться в external_reviews.

6. Если нужно улучшить HTML-парсинг Яндекс.Карт, редактируй только:
   node-parsers/yandex-maps-parser.mjs
*/

/*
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


        $limit = max(1, $source->parse_limit);

        $fakeReviews = [
            [
                'text' => "Хорошее обслуживание, вежливый персонал и вкусная еда.",
            ],
            [
                'text' => "Ресторан понравился, блюда свежие, атмосфера спокойная.",
            ],
            [
                'text' => "Долго ждали заказ, но еда была хорошая.",
            ],
            [
                'text' => "Уютное место, официанты быстро помогли с выбором.",
            ],
            [
                'text' => "Неплохой ресторан, но обслуживание могло быть быстрее.",
            ],
        ];

        return array_slice($fakeReviews, 0, $limit);
    }
}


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