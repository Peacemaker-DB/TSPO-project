<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class MonolithClient
{
    public function restaurants(): array
    {
        $response = Http::timeout(15)
            ->acceptJson()
            ->withHeaders($this->headers())
            ->get($this->url('/api/internal/restaurants'));

        if (!$response->successful()) {
            throw new RuntimeException(
                'Failed to fetch restaurants from monolith. Status: ' . $response->status()
            );
        }

        return $response->json('data', []);
    }

    public function restaurantReviews(int $restaurantId): array
    {
        $response = Http::timeout(60)
            ->acceptJson()
            ->withHeaders($this->headers())
            ->get($this->url("/api/internal/restaurants/{$restaurantId}/reviews"));

        if (!$response->successful()) {
            throw new RuntimeException(
                "Failed to fetch internal reviews for restaurant {$restaurantId}. Status: " . $response->status()
            );
        }

        return $response->json('data', []);
    }

    private function headers(): array
    {
        return [
            'X-Service-Token' => config('services.internal.token'),
        ];
    }

    private function url(string $path): string
    {
        return rtrim(config('services.monolith.internal_url'), '/') . $path;
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Проверить доступность монолита из analytics-service:

   docker compose exec analytics-service curl http://app:8000/api/internal/restaurants \
     -H "X-Service-Token: local-dev-service-token"

2. Ожидаемо должен вернуться список ресторанов.

3. MonolithClient используется только Analytics Service.
   Он не читает базу монолита напрямую.
*/