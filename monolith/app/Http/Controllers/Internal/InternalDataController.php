<?php

namespace App\Http\Controllers\Internal;

use App\Http\Controllers\Controller;
use App\Models\Restaurant;
use App\Models\Review;
use Illuminate\Http\JsonResponse;

class InternalDataController extends Controller
{
    /**
     * Список ресторанов из монолита.
     *
     * Используется Parser Service и Analytics Service.
     */
    public function restaurants(): JsonResponse
    {
        $restaurants = Restaurant::query()
            ->orderBy('id')
            ->get([
                'id',
                'name',
                'email',
                'phone_number',
                'role',
                'about',
                'created_at',
                'updated_at',
            ]);

        return response()->json([
            'data' => $restaurants,
        ]);
    }

    /**
     * Внутренние отзывы конкретного ресторана.
     *
     * Используется Analytics Service для объединения внутренних и внешних отзывов.
     */
    public function restaurantReviews(int $restaurantId): JsonResponse
    {
        $restaurant = Restaurant::findOrFail($restaurantId);

        $reviews = Review::query()
            ->where('restaurant_id', $restaurant->id)
            ->orderBy('id')
            ->get([
                'id',
                'restaurant_id',
                'user_id',
                'text',
                'created_at',
                'updated_at',
            ]);

        return response()->json([
            'restaurant' => [
                'id' => $restaurant->id,
                'name' => $restaurant->name,
            ],
            'data' => $reviews,
        ]);
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Получить список ресторанов:
   curl -X GET http://localhost:8000/api/internal/restaurants \
     -H "X-Service-Token: local-dev-service-token"

2. Получить внутренние отзывы ресторана:
   curl -X GET http://localhost:8000/api/internal/restaurants/1/reviews \
     -H "X-Service-Token: local-dev-service-token"

3. Без заголовка X-Service-Token оба запроса должны вернуть 401.
*/