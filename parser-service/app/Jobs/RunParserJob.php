<?php

namespace App\Jobs;

use App\Models\ExternalReview;
use App\Models\ParserRun;
use App\Models\RestaurantSource;
use App\Services\ParserManager;
use Exception;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class RunParserJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public int $tries = 1;

    public function __construct(
        private readonly int $parserRunId
    ) {
    }

    public function handle(ParserManager $parserManager): void
    {
        $run = ParserRun::findOrFail($this->parserRunId);

        $run->update([
            'status' => ParserRun::STATUS_RUNNING,
            'started_at' => now(),
            'error_message' => null,
        ]);

        $sourcesProcessed = 0;
        $reviewsFound = 0;
        $reviewsSaved = 0;

        try {
            $sourcesQuery = RestaurantSource::query()
                ->where('is_active', true)
                ->orderBy('id');

            if ($run->restaurant_id !== null) {
                $sourcesQuery->where('restaurant_id', $run->restaurant_id);
            }

            $sources = $sourcesQuery->get();

            foreach ($sources as $source) {
                $parsedReviews = $parserManager->parse($source);

                $sourcesProcessed++;
                $reviewsFound += count($parsedReviews);

                foreach ($parsedReviews as $parsedReview) {
                    $text = trim((string)($parsedReview['text'] ?? ''));

                    if ($text === '') {
                        continue;
                    }

                    $hash = $this->makeReviewHash($text);

                    try {
                        $review = ExternalReview::firstOrCreate(
                            [
                                'restaurant_id' => $source->restaurant_id,
                                'source_name' => $source->source_name,
                                'original_text_hash' => $hash,
                            ],
                            [
                                'source_url' => $source->source_url,
                                'text' => $text,
                                'parsed_at' => now(),
                            ]
                        );

                        if ($review->wasRecentlyCreated) {
                            $reviewsSaved++;
                        }
                    } catch (QueryException) {
                        // Если уникальный индекс сработал при параллельной вставке,
                        // просто не сохраняем дубль.
                        continue;
                    }
                }

                $source->update([
                    'last_parsed_at' => now(),
                ]);
            }

            $run->update([
                'status' => ParserRun::STATUS_COMPLETED,
                'sources_processed' => $sourcesProcessed,
                'reviews_found' => $reviewsFound,
                'reviews_saved' => $reviewsSaved,
                'finished_at' => now(),
            ]);
        } catch (Exception $exception) {
            $run->update([
                'status' => ParserRun::STATUS_FAILED,
                'error_message' => $exception->getMessage(),
                'finished_at' => now(),
            ]);

            throw $exception;
        }
    }

    private function makeReviewHash(string $text): string
    {
        $normalized = mb_strtolower(trim($text));

        $normalized = preg_replace('/\s+/u', ' ', $normalized);

        return hash('sha256', $normalized);
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Этот Job запускается асинхронно через Redis Queue.

2. После POST /api/run или POST /api/run/{restaurantId}
   в таблице parser_runs появится запись со статусом pending.

3. Чтобы задача реально выполнилась, нужно запустить worker:

   docker compose exec parser-service php artisan queue:work --once

   или постоянный worker:

   docker compose exec parser-service php artisan queue:work

4. После выполнения:
   - parser_runs.status должен стать completed;
   - external_reviews должны получить новые отзывы;
   - restaurant_sources.last_parsed_at должен обновиться.

5. Повторный запуск не должен создавать дубли,
   потому что используется original_text_hash.
*/