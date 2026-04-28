<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class IngredientsAllergen extends Model
{
    use HasFactory;

    public $timestamps = false;
    protected $table = "ingredients_allergens";
    protected $primaryKey = "id";
    protected $fillable = [
        'id',
        'id_allergen',
        'id_ingredients'
    ];
}
