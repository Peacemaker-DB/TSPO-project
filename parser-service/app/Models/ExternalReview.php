<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ExternalReview extends Model
{
    use HasFactory;

    protected $table = 'external_reviews';

    protected $fillable = [
        'restaurant_id',
        'source_name',
        'source_url',
        'text',
        'original_text_hash',
        'parsed_at',
    ];

    protected $casts = [
        'restaurant_id' => 'integer',
        'parsed_at' => 'datetime',
    ];
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Выполнить:
   docker compose exec parser-service php artisan tinker

2. В tinker:
   App\Models\ExternalReview::count();

3. Если ошибок нет, модель подключена к таблице external_reviews.
*/