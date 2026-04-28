<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    use HasFactory;

    protected $table = 'reviews';

    protected $primaryKey = 'id';

    protected $fillable = [
        'restaurant_id',
        'user_id',
        'text',
    ];

    public function restaurant()
    {
        return $this->belongsTo(Restaurant::class, 'restaurant_id', 'id');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. После создания файла выполнить:
   docker compose exec app composer dump-autoload

2. Проверить через tinker:
   docker compose exec app php artisan tinker

3. В tinker выполнить:
   App\Models\Review::count();

4. Если ошибок нет, модель подключена корректно.
*/