<?php

namespace App\Http\Controllers;

use App\Models\Restaurant;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    /**
     * Создание внутреннего отзыва клиентом.
     *
     * Используется клиентской частью монолита.
     * Отзыв потом будет забираться Analytics Service через internal API.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'restaurant_id' => ['required', 'integer', 'exists:restaurant,id'],
            'text' => ['required', 'string', 'min:3', 'max:5000'],
        ]);

        $user = auth('api')->user();

        $review = Review::create([
            'restaurant_id' => $validated['restaurant_id'],
            'user_id' => $user?->id,
            'text' => $validated['text'],
        ]);

        return response()->json([
            'message' => 'Review created successfully.',
            'data' => $review,
        ], 201);
    }

    /**
     * Получение внутренних отзывов конкретного ресторана.
     *
     * Может использоваться клиентом или админом внутри монолита.
     */
    public function restaurantReviews(int $restaurantId): JsonResponse
    {
        $restaurant = Restaurant::findOrFail($restaurantId);

        $reviews = Review::query()
            ->where('restaurant_id', $restaurant->id)
            ->latest()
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

    /**
     * Получение отзывов текущего ресторана.
     *
     * Используется, когда ресторан авторизован через guard restaurant.
     */
    public function myRestaurantReviews(): JsonResponse
    {
        $restaurant = auth('restaurant')->user();

        if (!$restaurant) {
            return response()->json([
                'message' => 'Restaurant is not authenticated.',
            ], 401);
        }

        $reviews = Review::query()
            ->where('restaurant_id', $restaurant->id)
            ->latest()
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

1. Создание отзыва клиентом:
   POST http://localhost:8000/api/user/reviews

   Headers:
   Authorization: Bearer CLIENT_JWT_TOKEN
   Content-Type: application/json

   Body:
   {
     "restaurant_id": 1,
     "text": "Хороший ресторан, вкусная еда и приятное обслуживание."
   }

2. Получение отзывов ресторана клиентом:
   GET http://localhost:8000/api/user/restaurants/1/reviews

   Headers:
   Authorization: Bearer CLIENT_JWT_TOKEN

3. Получение отзывов текущим рестораном:
   GET http://localhost:8000/api/restaurant/reviews/me

   Headers:
   Authorization: Bearer RESTAURANT_JWT_TOKEN
*/