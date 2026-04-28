<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class UserIsAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = auth()->user();

        // Неаутентифицированный пользователь
        if (!$user) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        // Проверка роли
        if ($user->role !== 'admin') {
            return response()->json(['error' => 'Forbidden. Admins only.'], 403);
        }

        return $next($request);
    }
}