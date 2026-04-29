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

1. Эта модель использует таблицу external_reviews,
   которую создал Parser Service.

2. Выполнить:

   docker compose exec analytics-service php artisan tinker

3. В tinker:

   App\Models\ExternalReview::count();

4. Если после парсинга там есть отзывы, число должно быть больше 0.
*/