<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use App\Models\Dishes;
use App\Models\Ingredients;

class DishesIngredientsResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'id_dishes' => Dishes::where('id', $this->id_dishes)->first()->id,
            'id_ingredients' => Ingredients::where('id', $this->id_ingredients)->first()->id,
        ];
    }
}
