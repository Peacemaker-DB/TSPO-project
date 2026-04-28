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
                'message' => 'Unauthorized internal service request.',
            ], 401);
        }

        return $next($request);
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. В .env должен быть добавлен INTERNAL_SERVICE_TOKEN.
2. Если запрос к /api/internal/* идёт без X-Service-Token, должен вернуться 401.
3. Если X-Service-Token совпадает с INTERNAL_SERVICE_TOKEN, запрос должен пройти.
*/