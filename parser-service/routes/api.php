<?php

use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'parser-service',
    ]);
});

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. После запуска docker compose открыть:
   http://localhost:8002/api/health

2. Ожидаемый ответ:
   {
     "status": "ok",
     "service": "parser-service"
   }

3. Если ответ есть, Parser Service работает.
*/