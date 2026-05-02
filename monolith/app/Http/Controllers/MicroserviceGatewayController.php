<?php

namespace App\Http\Controllers;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class MicroserviceGatewayController extends Controller
{
    /**
     * Проксирование admin-запросов в Parser Service через Gateway.
     *
     * Пример:
     * /api/admin/gateway/parser/sources
     * превратится в:
     * Gateway /api/parser/sources
     */
    public function parser(Request $request, ?string $path = null): JsonResponse
    {
        return $this->proxy($request, 'parser', $path);
    }

    /**
     * Проксирование admin-запросов в Analytics Service через Gateway.
     *
     * Пример:
     * /api/admin/gateway/analytics/criteria
     * превратится в:
     * Gateway /api/analytics/criteria
     */
    public function analytics(Request $request, ?string $path = null): JsonResponse
    {
        return $this->proxy($request, 'analytics', $path);
    }

    /**
     * Summary аналитики ресторана для клиента.
     *
     * Клиент видит только итоговый рейтинг и счётчики:
     * positive / neutral / negative.
     */
    public function clientRestaurantSummary(int $restaurantId): JsonResponse
    {
        return $this->gatewayGet("/api/analytics/restaurants/{$restaurantId}/summary");
    }

    /**
     * Summary аналитики для авторизованного ресторана.
     *
     * Ресторан видит аналитику только по самому себе,
     * потому что id берётся из JWT guard restaurant.
     */
    public function myRestaurantSummary(): JsonResponse
    {
        $restaurant = auth('restaurant')->user();

        if (!$restaurant) {
            return response()->json([
                'message' => 'Restaurant is not authenticated.',
            ], 401);
        }

        return $this->gatewayGet("/api/analytics/restaurants/{$restaurant->id}/summary");
    }

    /**
     * Подробная аналитика ресторана для админа.
     *
     * Здесь можно получать criteria_summary и все результаты анализа.
     */
    public function adminRestaurantDetails(int $restaurantId): JsonResponse
    {
        return $this->gatewayGet("/api/analytics/restaurants/{$restaurantId}/details");
    }

    /**
     * Универсальный proxy для admin-запросов.
     */
    private function proxy(Request $request, string $service, ?string $path = null): JsonResponse
    {
        $targetUrl = $this->gatewayUrl("/api/{$service}" . $this->normalizePath($path));

        try {
            $pendingRequest = Http::timeout(30)
                ->acceptJson()
                ->withHeaders($this->gatewayHeaders());

            if ($this->requestHasBody($request)) {
                $pendingRequest = $pendingRequest->withBody(
                    $request->getContent(),
                    $request->header('Content-Type', 'application/json')
                );
            }

            $response = $pendingRequest->send($request->method(), $targetUrl, [
                'query' => $request->query(),
            ]);

            return response()->json(
                $response->json(),
                $response->status()
            );
        } catch (ConnectionException $exception) {
            return response()->json([
                'message' => 'Monolith could not connect to Gateway Service.',
                'error' => $exception->getMessage(),
            ], 502);
        }
    }

    /**
     * Упрощённый GET-запрос в Gateway.
     */
    private function gatewayGet(string $path): JsonResponse
    {
        try {
            $response = Http::timeout(30)
                ->acceptJson()
                ->withHeaders($this->gatewayHeaders())
                ->get($this->gatewayUrl($path));

            return response()->json(
                $response->json(),
                $response->status()
            );
        } catch (ConnectionException $exception) {
            return response()->json([
                'message' => 'Monolith could not connect to Gateway Service.',
                'error' => $exception->getMessage(),
            ], 502);
        }
    }

    private function gatewayHeaders(): array
    {
        return [
            'X-Service-Token' => config('services.internal.token'),
            'X-Caller-Service' => 'monolith',
        ];
    }

    private function gatewayUrl(string $path): string
    {
        return rtrim(config('services.gateway.url'), '/') . $path;
    }

    private function normalizePath(?string $path): string
    {
        $path = trim($path ?? '', '/');

        return $path === '' ? '' : "/{$path}";
    }

    private function requestHasBody(Request $request): bool
    {
        return in_array(strtoupper($request->method()), [
            'POST',
            'PUT',
            'PATCH',
            'DELETE',
        ], true) && $request->getContent() !== '';
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Этот контроллер находится в монолите.

2. Он нужен, чтобы frontend обращался к монолиту,
   а монолит уже сам обращался к Gateway.

3. Пример цепочки:

   Frontend:
   GET /api/user/restaurants/1/analytics/summary

   Monolith:
   MicroserviceGatewayController

   Gateway:
   /api/analytics/restaurants/1/summary

   Analytics Service:
   /api/restaurants/1/summary

4. Для admin-запросов есть универсальный proxy:

   /api/admin/gateway/parser/*
   /api/admin/gateway/analytics/*

5. Для клиента и ресторана есть ограниченные summary-эндпоинты,
   чтобы они не получали подробную admin-аналитику.
*/