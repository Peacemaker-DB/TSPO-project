<?php

namespace App\Http\Resources;

use App\Models\Allergen;
use App\Models\Ingredients;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IngredientsAllergenResource extends JsonResource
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
            'id_allergen' => Allergen::where('id', $this->id_allergen)->first()->id,
            'id_ingredients' => Ingredients::where('id', $this->id_ingredients)->first()->id,
        ];
    }
}
