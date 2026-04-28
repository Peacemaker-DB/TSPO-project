<?php

use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'analytics-service',
    ]);
});

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. После запуска docker compose открыть:
   http://localhost:8003/api/health

2. Ожидаемый ответ:
   {
     "status": "ok",
     "service": "analytics-service"
   }

3. Если ответ есть, Analytics Service работает.
*/