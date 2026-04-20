<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AllergenUser extends Model
{
    use HasFactory;

    public $timestamps = false;
    protected $table = "allergen_users";
    protected $primaryKey = "id";
    protected $fillable = [
        'id',
        'id_allergen',
        'id_user'
    ];
}
