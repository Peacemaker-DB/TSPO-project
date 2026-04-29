<?php

namespace App\Http\Controllers;

use App\Jobs\RecalculateAnalyticsJob;
use App\Models\AnalysisRun;
use App\Models\RestaurantAnalysisSummary;
use App\Models\ReviewAnalysisResult;
use Illuminate\Http\JsonResponse;

class AnalyticsController extends Controller
{
    public function recalculateAll(): JsonResponse
    {
        $run = AnalysisRun::create([
            'restaurant_id' => null,
            'status' => AnalysisRun::STATUS_PENDING,
        ]);

        RecalculateAnalyticsJob::dispatch($run->id);

        return response()->json([
            'message' => 'Analytics recalculation has been queued for all restaurants.',
            'data' => $run,
        ], 202);
    }

    public function recalculateRestaurant(int $restaurantId): JsonResponse
    {
        $run = AnalysisRun::create([
            'restaurant_id' => $restaurantId,
            'status' => AnalysisRun::STATUS_PENDING,
        ]);

        RecalculateAnalyticsJob::dispatch($run->id);

        return response()->json([
            'message' => 'Analytics recalculation has been queued for selected restaurant.',
            'data' => $run,
        ], 202);
    }

    public function showRun(int $runId): JsonResponse
    {
        $run = AnalysisRun::findOrFail($runId);

        return response()->json([
            'data' => $run,
        ]);
    }

    public function summary(int $restaurantId): JsonResponse
    {
        $summary = RestaurantAnalysisSummary::query()
            ->where('restaurant_id', $restaurantId)
            ->first();

        if (!$summary) {
            return response()->json([
                'message' => 'Analytics summary has not been calculated yet.',
                'data' => [
                    'restaurant_id' => $restaurantId,
                    'final_score' => 50.00,
                    'positive_count' => 0,
                    'neutral_count' => 0,
                    'negative_count' => 0,
                    'reviews_count' => 0,
                    'calculated_at' => null,
                ],
            ]);
        }

        return response()->json([
            'data' => $summary,
        ]);
    }

    public function details(int $restaurantId): JsonResponse
    {
        $summary = RestaurantAnalysisSummary::query()
            ->where('restaurant_id', $restaurantId)
            ->first();

        $latestRunId = ReviewAnalysisResult::query()
            ->where('restaurant_id', $restaurantId)
            ->latest('id')
            ->value('analysis_run_id');

        if (!$latestRunId) {
            return response()->json([
                'message' => 'Detailed analytics has not been calculated yet.',
                'summary' => $summary,
                'criteria_summary' => [],
                'results' => [],
            ]);
        }

        $results = ReviewAnalysisResult::query()
            ->with('criterion')
            ->where('restaurant_id', $restaurantId)
            ->where('analysis_run_id', $latestRunId)
            ->orderBy('criterion_id')
            ->orderBy('review_source')
            ->orderBy('review_source_id')
            ->get();

        $criteriaSummary = $results
            ->groupBy('criterion_id')
            ->map(function ($items) {
                $criterion = $items->first()->criterion;

                return [
                    'criterion_id' => $criterion?->id,
                    'criterion_name' => $criterion?->name,
                    'criterion_type' => $criterion?->type,
                    'criterion_weight' => $criterion?->weight,
                    'average_score' => round($items->avg('score'), 2),
                    'positive_count' => $items->where('sentiment', ReviewAnalysisResult::SENTIMENT_POSITIVE)->count(),
                    'neutral_count' => $items->where('sentiment', ReviewAnalysisResult::SENTIMENT_NEUTRAL)->count(),
                    'negative_count' => $items->where('sentiment', ReviewAnalysisResult::SENTIMENT_NEGATIVE)->count(),
                    'results_count' => $items->count(),
                ];
            })
            ->values();

        return response()->json([
            'summary' => $summary,
            'analysis_run_id' => $latestRunId,
            'criteria_summary' => $criteriaSummary,
            'results' => $results,
        ]);
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Запустить пересчёт всех ресторанов:

   curl -X POST http://localhost:8001/api/analytics/recalculate \
     -H "X-Service-Token: local-dev-service-token"

2. Запустить пересчёт одного ресторана:

   curl -X POST http://localhost:8001/api/analytics/recalculate/1 \
     -H "X-Service-Token: local-dev-service-token"

3. Выполнить задачу очереди:

   docker compose exec analytics-service php artisan queue:work --once

4. Получить summary:

   curl -X GET http://localhost:8001/api/analytics/restaurants/1/summary \
     -H "X-Service-Token: local-dev-service-token"

5. Получить details:

   curl -X GET http://localhost:8001/api/analytics/restaurants/1/details \
     -H "X-Service-Token: local-dev-service-token"

6. Summary предназначен для клиентов и владельцев ресторанов.
   Details предназначен для админа.
*/