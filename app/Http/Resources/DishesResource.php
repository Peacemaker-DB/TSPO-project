<?php

namespace App\Http\Resources;

use App\Models\Restaurant;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DishesResource extends JsonResource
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
            'type' => $this->type,
            'name' => $this->name,
            'description' => $this->description,
            'stop_list' => $this->stop_list,
            'price' => $this->price,
            'image' => $this->image
        ];
    }
}
