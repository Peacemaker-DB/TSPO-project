<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use App\Models\Allergen;
use App\Models\User;

class AllergenUserResource extends JsonResource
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
            'id_user' => User::where('id', $this->id_user)->first()->id,
        ];
    }
}
