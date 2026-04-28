<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Tymon\JWTAuth\Contracts\JWTSubject;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Mail;
use App\Mail\NewRestaurantRegistered;
use App\Mail\WelcomeRestaurant;
use Illuminate\Foundation\Auth\User as Authenticatable;
class Restaurant extends Authenticatable implements JWTSubject
{
    use HasFactory;
    use Notifiable;

    protected $table = "restaurant";
    protected $primaryKey = "id";
    protected $fillable = [
        'id',
        'name',
        'phone_number',
        'email',
        'role',
        'password',
        'about'
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [];
    }

    public function reviews()
    {
        return $this->hasMany(Review::class, 'restaurant_id', 'id');
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Убедиться, что сверху файла есть namespace App\Models.
2. Дополнительный use для Review не нужен, потому что Review находится в том же namespace App\Models.
3. Проверка через tinker:
   docker compose exec app php artisan tinker

4. Затем:
   App\Models\Restaurant::find(1)?->reviews;

5. Если ресторан с id=1 существует, команда должна вернуть коллекцию отзывов.
*/
