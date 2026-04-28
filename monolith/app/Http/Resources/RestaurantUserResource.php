<?php

namespace App\Http\Resources;

use App\Models\Restaurant;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RestaurantUserResource extends JsonResource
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
            'id_restaurant' => Restaurant::where('id', $this->id_restaurant)->first()->id,
            'id_user' => User::where('id', $this->id_user)->first()->id,
        ];
    }
}
