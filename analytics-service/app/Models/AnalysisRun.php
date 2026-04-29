<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AnalysisRun extends Model
{
    use HasFactory;

    public const STATUS_PENDING = 'pending';
    public const STATUS_RUNNING = 'running';
    public const STATUS_COMPLETED = 'completed';
    public const STATUS_FAILED = 'failed';

    protected $table = 'analysis_runs';

    protected $fillable = [
        'restaurant_id',
        'status',
        'restaurants_processed',
        'reviews_processed',
        'error_message',
        'started_at',
        'finished_at',
    ];

    protected $casts = [
        'restaurant_id' => 'integer',
        'restaurants_processed' => 'integer',
        'reviews_processed' => 'integer',
        'started_at' => 'datetime',
        'finished_at' => 'datetime',
    ];
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Выполнить:

   docker compose exec analytics-service php artisan tinker

2. В tinker:

   App\Models\AnalysisRun::count();

3. Если ошибок нет, модель работает.
*/