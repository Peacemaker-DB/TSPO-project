<?php

use App\Http\Controllers\ParserController;
use App\Http\Controllers\SourceController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'parser-service',
    ]);
});

Route::middleware('service.token')->group(function () {
    Route::get('/sources/{restaurantId}', [SourceController::class, 'index']);
    Route::post('/sources', [SourceController::class, 'store']);
    Route::put('/sources/{source}', [SourceController::class, 'update']);
    Route::delete('/sources/{source}', [SourceController::class, 'destroy']);

    Route::post('/run', [ParserController::class, 'runAll']);
    Route::post('/run/{restaurantId}', [ParserController::class, 'runRestaurant']);
    Route::get('/runs/{runId}', [ParserController::class, 'show']);
});

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Проверить список маршрутов:

   docker compose exec parser-service php artisan route:list

2. Должны быть маршруты:

   GET     api/health
   GET     api/sources/{restaurantId}
   POST    api/sources
   PUT     api/sources/{source}
   DELETE  api/sources/{source}
   POST    api/run
   POST    api/run/{restaurantId}
   GET     api/runs/{runId}

3. Через Gateway эти маршруты вызываются так:

   Parser напрямую:
   http://localhost:8002/api/sources

   Через Gateway:
   http://localhost:8001/api/parser/sources

4. Для проекта используем вызовы через Gateway.
*/