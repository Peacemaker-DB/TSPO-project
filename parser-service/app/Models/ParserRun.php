<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ParserRun extends Model
{
    use HasFactory;

    public const STATUS_PENDING = 'pending';
    public const STATUS_RUNNING = 'running';
    public const STATUS_COMPLETED = 'completed';
    public const STATUS_FAILED = 'failed';

    protected $table = 'parser_runs';

    protected $fillable = [
        'restaurant_id',
        'status',
        'sources_processed',
        'reviews_found',
        'reviews_saved',
        'error_message',
        'started_at',
        'finished_at',
    ];

    protected $casts = [
        'restaurant_id' => 'integer',
        'sources_processed' => 'integer',
        'reviews_found' => 'integer',
        'reviews_saved' => 'integer',
        'started_at' => 'datetime',
        'finished_at' => 'datetime',
    ];
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Выполнить:
   docker compose exec parser-service php artisan tinker

2. В tinker:
   App\Models\ParserRun::count();

3. Если ошибок нет, модель работает.
*/