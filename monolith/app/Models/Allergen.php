<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Allergen extends Model
{
    use HasFactory;

    public $timestamps = false;
    protected $table = "allergens";
    protected $primaryKey = "id";
    protected $fillable = [
        'id',
        'name'
    ];
}
