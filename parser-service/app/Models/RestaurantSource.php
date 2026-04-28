<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RestaurantSource extends Model
{
    use HasFactory;

    protected $table = 'restaurant_sources';

    protected $fillable = [
        'restaurant_id',
        'source_name',
        'source_url',
        'parse_limit',
        'is_active',
        'last_parsed_at',
    ];

    protected $casts = [
        'restaurant_id' => 'integer',
        'parse_limit' => 'integer',
        'is_active' => 'boolean',
        'last_parsed_at' => 'datetime',
    ];
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Выполнить:
   docker compose exec parser-service php artisan tinker

2. В tinker:
   App\Models\RestaurantSource::count();

3. Если ошибок нет, модель работает.
*/