<?php

use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'gateway-service',
    ]);
});

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. После запуска docker compose открыть:
   http://localhost:8001/api/health

2. Ожидаемый ответ:
   {
     "status": "ok",
     "service": "gateway-service"
   }

3. Если ответ есть, Gateway Service работает.
*/