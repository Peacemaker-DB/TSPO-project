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
                'message' => 'Unauthorized parser service request.',
            ], 401);
        }

        return $next($request);
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Все рабочие маршруты Parser Service будут требовать заголовок:

   X-Service-Token: local-dev-service-token

2. Без этого заголовка Parser Service должен вернуть 401.

3. /api/health оставляем открытым, чтобы удобно проверять состояние сервиса.
*/