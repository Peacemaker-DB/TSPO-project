<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Dishes extends Model
{
    use HasFactory;

    public $timestamps = false;
    protected $table = "dishes";
    protected $primaryKey = "id";
    protected $fillable = [
        'id',
        'id_restaurant',
        'type',
        'name',
        'description',
        'price',
        'stop_list',
        'image'
    ];
    
}

