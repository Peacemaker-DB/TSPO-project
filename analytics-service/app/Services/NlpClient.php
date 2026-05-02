<?php

namespace App\Services;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class NlpClient
{
    public function analyze(string $text, Collection $criteria): array
    {
        $payload = [
            'text' => $text,
            'criteria' => $criteria->map(function ($criterion) {
                return [
                    'id' => $criterion->id,
                    'name' => $criterion->name,
                    'keywords' => $criterion->keywords ?? [],
                    'type' => $criterion->type,
                    'weight' => (float) $criterion->weight,
                ];
            })->values()->all(),
        ];

        $response = Http::timeout(120)
            ->acceptJson()
            ->post($this->url('/analyze'), $payload);

        if (!$response->successful()) {
            throw new RuntimeException(
                'NLP Service analysis failed. Status: ' . $response->status()
            );
        }

        return $response->json('results', []);
    }

    private function url(string $path): string
    {
        return rtrim(config('services.nlp.url'), '/') . $path;
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Проверить доступность NLP Service из analytics-service:

   docker compose exec analytics-service curl http://nlp-service:8000/health

2. Ожидаемый ответ:

   {"status":"ok","service":"nlp-service"}

3. NlpClient отправляет POST /analyze в Python FastAPI.
*/