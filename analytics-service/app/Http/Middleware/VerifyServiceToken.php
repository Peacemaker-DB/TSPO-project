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
                'message' => 'Unauthorized analytics service request.',
            ], 401);
        }

        return $next($request);
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Все рабочие маршруты Analytics Service будут требовать:

   X-Service-Token: local-dev-service-token

2. Без токена сервис должен вернуть 401.

3. /api/health оставляем открытым для проверки состояния сервиса.
*/