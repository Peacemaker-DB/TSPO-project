<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReviewAnalysisResult extends Model
{
    use HasFactory;

    public const SOURCE_INTERNAL = 'internal';
    public const SOURCE_EXTERNAL = 'external';

    public const SENTIMENT_POSITIVE = 'positive';
    public const SENTIMENT_NEUTRAL = 'neutral';
    public const SENTIMENT_NEGATIVE = 'negative';

    protected $table = 'review_analysis_results';

    protected $fillable = [
        'analysis_run_id',
        'restaurant_id',
        'review_source',
        'review_source_id',
        'criterion_id',
        'score',
        'sentiment',
    ];

    protected $casts = [
        'analysis_run_id' => 'integer',
        'restaurant_id' => 'integer',
        'review_source_id' => 'integer',
        'criterion_id' => 'integer',
        'score' => 'integer',
    ];

    public function criterion()
    {
        return $this->belongsTo(AnalysisCriterion::class, 'criterion_id', 'id');
    }

    public function run()
    {
        return $this->belongsTo(AnalysisRun::class, 'analysis_run_id', 'id');
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Выполнить:

   docker compose exec analytics-service php artisan tinker

2. В tinker:

   App\Models\ReviewAnalysisResult::count();

3. Если ошибок нет, модель работает.
*/