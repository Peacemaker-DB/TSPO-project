<?php

namespace App\Jobs;

use App\Models\AnalysisCriterion;
use App\Models\AnalysisRun;
use App\Models\ExternalReview;
use App\Models\RestaurantAnalysisSummary;
use App\Models\ReviewAnalysisResult;
use App\Services\MonolithClient;
use App\Services\NlpClient;
use Exception;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class RecalculateAnalyticsJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public int $tries = 1;

    public function __construct(
        private readonly int $analysisRunId
    ) {
    }

    public function handle(MonolithClient $monolithClient, NlpClient $nlpClient): void
    {
        $run = AnalysisRun::findOrFail($this->analysisRunId);

        $run->update([
            'status' => AnalysisRun::STATUS_RUNNING,
            'started_at' => now(),
            'error_message' => null,
        ]);

        $restaurantsProcessed = 0;
        $reviewsProcessed = 0;

        try {
            $criteria = AnalysisCriterion::query()
                ->where('is_active', true)
                ->orderBy('id')
                ->get();

            $restaurantIds = $this->restaurantIdsForRun($run, $monolithClient);

            foreach ($restaurantIds as $restaurantId) {
                $reviews = $this->collectReviews($restaurantId, $monolithClient);

                $restaurantResult = $this->analyzeRestaurant(
                    run: $run,
                    restaurantId: $restaurantId,
                    reviews: $reviews,
                    criteria: $criteria,
                    nlpClient: $nlpClient
                );

                RestaurantAnalysisSummary::updateOrCreate(
                    [
                        'restaurant_id' => $restaurantId,
                    ],
                    [
                        'final_score' => $restaurantResult['final_score'],
                        'positive_count' => $restaurantResult['positive_count'],
                        'neutral_count' => $restaurantResult['neutral_count'],
                        'negative_count' => $restaurantResult['negative_count'],
                        'reviews_count' => $restaurantResult['reviews_count'],
                        'calculated_at' => now(),
                    ]
                );

                $restaurantsProcessed++;
                $reviewsProcessed += $restaurantResult['reviews_count'];
            }

            $run->update([
                'status' => AnalysisRun::STATUS_COMPLETED,
                'restaurants_processed' => $restaurantsProcessed,
                'reviews_processed' => $reviewsProcessed,
                'finished_at' => now(),
            ]);
        } catch (Exception $exception) {
            $run->update([
                'status' => AnalysisRun::STATUS_FAILED,
                'error_message' => $exception->getMessage(),
                'finished_at' => now(),
            ]);

            throw $exception;
        }
    }

    private function restaurantIdsForRun(AnalysisRun $run, MonolithClient $monolithClient): array
    {
        if ($run->restaurant_id !== null) {
            return [(int) $run->restaurant_id];
        }

        return collect($monolithClient->restaurants())
            ->pluck('id')
            ->map(fn ($id) => (int) $id)
            ->filter(fn ($id) => $id > 0)
            ->values()
            ->all();
    }

    private function collectReviews(int $restaurantId, MonolithClient $monolithClient): array
    {
        $externalReviews = ExternalReview::query()
            ->where('restaurant_id', $restaurantId)
            ->orderBy('id')
            ->get()
            ->map(function (ExternalReview $review) {
                return [
                    'source' => ReviewAnalysisResult::SOURCE_EXTERNAL,
                    'id' => $review->id,
                    'text' => $review->text,
                ];
            });

        $internalReviews = collect($monolithClient->restaurantReviews($restaurantId))
            ->map(function (array $review) {
                return [
                    'source' => ReviewAnalysisResult::SOURCE_INTERNAL,
                    'id' => (int) $review['id'],
                    'text' => (string) $review['text'],
                ];
            });

        return $externalReviews
            ->concat($internalReviews)
            ->filter(fn ($review) => trim($review['text']) !== '')
            ->values()
            ->all();
    }

    private function analyzeRestaurant(
        AnalysisRun $run,
        int $restaurantId,
        array $reviews,
        $criteria,
        NlpClient $nlpClient
    ): array {
        if (count($reviews) === 0) {
            return [
                'final_score' => 50.00,
                'positive_count' => 0,
                'neutral_count' => 0,
                'negative_count' => 0,
                'reviews_count' => 0,
            ];
        }

        if ($criteria->isEmpty()) {
            return [
                'final_score' => 50.00,
                'positive_count' => 0,
                'neutral_count' => count($reviews),
                'negative_count' => 0,
                'reviews_count' => count($reviews),
            ];
        }

        $reviewScores = [];
        $positiveCount = 0;
        $neutralCount = 0;
        $negativeCount = 0;

        foreach ($reviews as $review) {
            $nlpResults = collect(
                $nlpClient->analyze($review['text'], $criteria)
            )->keyBy('criterion_id');

            $weightedScoreSum = 0.0;
            $weightSum = 0.0;

            foreach ($criteria as $criterion) {
                $nlpResult = $nlpResults->get($criterion->id);

                $score = $this->normalizeScore($nlpResult['score'] ?? 50);
                $sentiment = $nlpResult['sentiment'] ?? $this->sentimentFromScore($score);
                $weight = max(0.01, (float) $criterion->weight);

                ReviewAnalysisResult::create([
                    'analysis_run_id' => $run->id,
                    'restaurant_id' => $restaurantId,
                    'review_source' => $review['source'],
                    'review_source_id' => $review['id'],
                    'criterion_id' => $criterion->id,
                    'score' => $score,
                    'sentiment' => $sentiment,
                ]);

                $weightedScoreSum += $score * $weight;
                $weightSum += $weight;
            }

            $reviewScore = $weightSum > 0
                ? round($weightedScoreSum / $weightSum, 2)
                : 50.00;

            $reviewScores[] = $reviewScore;

            $reviewSentiment = $this->sentimentFromScore($reviewScore);

            if ($reviewSentiment === ReviewAnalysisResult::SENTIMENT_POSITIVE) {
                $positiveCount++;
            } elseif ($reviewSentiment === ReviewAnalysisResult::SENTIMENT_NEGATIVE) {
                $negativeCount++;
            } else {
                $neutralCount++;
            }
        }

        return [
            'final_score' => round(array_sum($reviewScores) / count($reviewScores), 2),
            'positive_count' => $positiveCount,
            'neutral_count' => $neutralCount,
            'negative_count' => $negativeCount,
            'reviews_count' => count($reviews),
        ];
    }

    private function normalizeScore(mixed $score): int
    {
        $score = (int) round((float) $score);

        return max(0, min(100, $score));
    }

    private function sentimentFromScore(float $score): string
    {
        if ($score >= 70) {
            return ReviewAnalysisResult::SENTIMENT_POSITIVE;
        }

        if ($score < 40) {
            return ReviewAnalysisResult::SENTIMENT_NEGATIVE;
        }

        return ReviewAnalysisResult::SENTIMENT_NEUTRAL;
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Job запускается после POST /api/analytics/recalculate
   или POST /api/analytics/recalculate/{restaurantId}.

2. Чтобы задача выполнилась, нужен worker:

   docker compose exec analytics-service php artisan queue:work --once

3. Job делает:
   - получает рестораны из монолита;
   - получает внутренние отзывы из монолита;
   - получает внешние отзывы из external_reviews;
   - отправляет текст и критерии в NLP Service;
   - сохраняет результаты в review_analysis_results;
   - обновляет итог в restaurant_analysis_summaries.

4. Если критерий не найден NLP-сервисом, используется score = 50.
   Это соответствует договорённости: null считается нейтральной оценкой.
*/