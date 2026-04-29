<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AnalysisCriterion extends Model
{
    use HasFactory;

    public const TYPE_POSITIVE = 'positive';
    public const TYPE_NEGATIVE = 'negative';

    protected $table = 'analysis_criteria';

    protected $fillable = [
        'name',
        'keywords',
        'type',
        'weight',
        'is_active',
    ];

    protected $casts = [
        'keywords' => 'array',
        'weight' => 'float',
        'is_active' => 'boolean',
    ];
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Выполнить:

   docker compose exec analytics-service php artisan tinker

2. В tinker:

   App\Models\AnalysisCriterion::count();

3. Если ошибок нет, модель работает.
*/