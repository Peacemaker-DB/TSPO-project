<?php

namespace App\Http\Controllers;

use App\Jobs\RunParserJob;
use App\Models\ParserRun;
use Illuminate\Http\JsonResponse;

class ParserController extends Controller
{
    public function runAll(): JsonResponse
    {
        $run = ParserRun::create([
            'restaurant_id' => null,
            'status' => ParserRun::STATUS_PENDING,
        ]);

        RunParserJob::dispatch($run->id);

        return response()->json([
            'message' => 'Parser run has been queued for all active sources.',
            'data' => $run,
        ], 202);
    }

    public function runRestaurant(int $restaurantId): JsonResponse
    {
        $run = ParserRun::create([
            'restaurant_id' => $restaurantId,
            'status' => ParserRun::STATUS_PENDING,
        ]);

        RunParserJob::dispatch($run->id);

        return response()->json([
            'message' => 'Parser run has been queued for selected restaurant.',
            'data' => $run,
        ], 202);
    }

    public function show(int $runId): JsonResponse
    {
        $run = ParserRun::findOrFail($runId);

        return response()->json([
            'data' => $run,
        ]);
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Запуск парсинга по всем активным источникам:

   curl -X POST http://localhost:8001/api/parser/run \
     -H "X-Service-Token: local-dev-service-token"

2. Запуск парсинга по одному ресторану:

   curl -X POST http://localhost:8001/api/parser/run/1 \
     -H "X-Service-Token: local-dev-service-token"

3. Проверить статус запуска:

   curl -X GET http://localhost:8001/api/parser/runs/1 \
     -H "X-Service-Token: local-dev-service-token"

4. Важно:
   Запрос только ставит задачу в Redis Queue.
   Чтобы задача выполнилась, нужен queue worker:

   docker compose exec parser-service php artisan queue:work --once
*/