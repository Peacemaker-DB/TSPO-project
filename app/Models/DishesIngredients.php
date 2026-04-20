<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DishesIngredients extends Model
{
    use HasFactory;

    public $timestamps = false;
    protected $table = "dishes_ingredients";
    protected $primaryKey = "id";
    protected $fillable = [
        'id',
        'id_dishes',
        'id_ingredients'
    ];
}
