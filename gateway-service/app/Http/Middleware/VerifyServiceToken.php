<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerifyServiceToken
{
    public function handle(Request $request, Closure $next): Response
    {
        $expectedToken = config('services.internal.token');
        $providedToken = $request->header('X-Service-Token');

        if (!$expectedToken || !$providedToken || !hash_equals($expectedToken, $providedToken)) {
            return response()->json([
                'message' => 'Unauthorized gateway request.',
            ], 401);
        }

        return $next($request);
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Этот middleware защищает маршруты Gateway от прямого внешнего вызова.

2. Запрос без заголовка:

   X-Service-Token: local-dev-service-token

   должен вернуть 401.

3. Запрос с правильным заголовком должен пройти дальше в Parser Service или Analytics Service.
*/