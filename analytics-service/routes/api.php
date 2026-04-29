<?php

use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\CriteriaController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'analytics-service',
    ]);
});

Route::middleware('service.token')->group(function () {
    Route::get('/criteria', [CriteriaController::class, 'index']);
    Route::post('/criteria', [CriteriaController::class, 'store']);
    Route::put('/criteria/{criterion}', [CriteriaController::class, 'update']);
    Route::delete('/criteria/{criterion}', [CriteriaController::class, 'destroy']);

    Route::post('/recalculate', [AnalyticsController::class, 'recalculateAll']);
    Route::post('/recalculate/{restaurantId}', [AnalyticsController::class, 'recalculateRestaurant']);

    Route::get('/runs/{runId}', [AnalyticsController::class, 'showRun']);

    Route::get('/restaurants/{restaurantId}/summary', [AnalyticsController::class, 'summary']);
    Route::get('/restaurants/{restaurantId}/details', [AnalyticsController::class, 'details']);
});

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Проверить маршруты:

   docker compose exec analytics-service php artisan route:list

2. Должны быть маршруты:

   GET     api/health
   GET     api/criteria
   POST    api/criteria
   PUT     api/criteria/{criterion}
   DELETE  api/criteria/{criterion}
   POST    api/recalculate
   POST    api/recalculate/{restaurantId}
   GET     api/runs/{runId}
   GET     api/restaurants/{restaurantId}/summary
   GET     api/restaurants/{restaurantId}/details

3. Через Gateway эти маршруты вызываются так:

   http://localhost:8001/api/analytics/criteria
   http://localhost:8001/api/analytics/recalculate/1
   http://localhost:8001/api/analytics/restaurants/1/summary
*/