<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RestaurantUser extends Model
{
    use HasFactory;

    public $timestamps = false;
    protected $table = "restaurant_users";
    protected $primaryKey = "id";
    protected $fillable = [
        'id',
        'id_restaurant',
        'id_user'
    ];
}
