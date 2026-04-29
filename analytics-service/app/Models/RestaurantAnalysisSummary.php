<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RestaurantAnalysisSummary extends Model
{
    use HasFactory;

    protected $table = 'restaurant_analysis_summaries';

    protected $fillable = [
        'restaurant_id',
        'final_score',
        'positive_count',
        'neutral_count',
        'negative_count',
        'reviews_count',
        'calculated_at',
    ];

    protected $casts = [
        'restaurant_id' => 'integer',
        'final_score' => 'float',
        'positive_count' => 'integer',
        'neutral_count' => 'integer',
        'negative_count' => 'integer',
        'reviews_count' => 'integer',
        'calculated_at' => 'datetime',
    ];
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Выполнить:

   docker compose exec analytics-service php artisan tinker

2. В tinker:

   App\Models\RestaurantAnalysisSummary::count();

3. Если ошибок нет, модель работает.
*/