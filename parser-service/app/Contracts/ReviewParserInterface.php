<?php

namespace App\Contracts;

use App\Models\RestaurantSource;

interface ReviewParserInterface
{
    /**
     * Возвращает массив отзывов.
     *
     * Каждый элемент массива должен иметь минимум:
     *
     * [
     *   'text' => 'Текст отзыва'
     * ]
     *
     * В будущем сюда можно добавить:
     * [
     *   'text' => '...',
     *   'author' => null,
     *   'date' => null,
     *   'external_id' => null
     * ]
     *
     * Но для текущего проекта обязателен только text.
     */
    public function parse(RestaurantSource $source): array;
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Этот файл сам по себе не запускается.
2. Он задаёт контракт для всех парсеров.
3. YandexMapsParser и OtzovikParser обязаны реализовать метод parse().
4. Благодаря этому контроллеры и Job не зависят от конкретного сайта.
*/