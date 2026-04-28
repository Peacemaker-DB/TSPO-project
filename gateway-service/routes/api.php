<?php

use App\Http\Controllers\GatewayProxyController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'gateway-service',
    ]);
});

Route::middleware('service.token')->group(function () {
    Route::any('/parser/{path?}', [GatewayProxyController::class, 'parser'])
        ->where('path', '.*');

    Route::any('/analytics/{path?}', [GatewayProxyController::class, 'analytics'])
        ->where('path', '.*');
});

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Gateway health без токена:

   curl http://localhost:8001/api/health

   Ожидаемый ответ:
   {
     "status": "ok",
     "service": "gateway-service"
   }

2. Parser через Gateway без токена:

   curl http://localhost:8001/api/parser/health

   Ожидаемый ответ:
   {
     "message": "Unauthorized gateway request."
   }

3. Parser через Gateway с токеном:

   curl -X GET http://localhost:8001/api/parser/health \
     -H "X-Service-Token: local-dev-service-token"

   Ожидаемый ответ:
   {
     "status": "ok",
     "service": "parser-service"
   }

4. Analytics через Gateway с токеном:

   curl -X GET http://localhost:8001/api/analytics/health \
     -H "X-Service-Token: local-dev-service-token"

   Ожидаемый ответ:
   {
     "status": "ok",
     "service": "analytics-service"
   }

5. Смысл маршрутизации:

   Gateway:
   /api/parser/health

   превращается во внутренний запрос:
   parser-service:
   /api/health

   Gateway:
   /api/analytics/health

   превращается во внутренний запрос:
   analytics-service:
   /api/health
*/