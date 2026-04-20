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
        /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    /**
     * Вернуть ключ-значение, которое должно быть включено в JWT.
     *
     * @return array
     */
    public function getJWTCustomClaims()
    {
        return [];
    }
}
