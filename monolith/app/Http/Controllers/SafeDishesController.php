<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Dishes;
use App\Models\Restaurant;
use App\Models\AllergenUser;
use App\Models\DishesIngredients;
use App\Models\IngredientsAllergen;

class SafeDishesController extends Controller
{
    public function safeDishes(Restaurant $restaurant)
    {
        $user = auth()->user();

        // Получаем аллергены, вызывающие аллергию у пользователя
        $allergenIds = AllergenUser::where('id_user', $user->id)
            ->pluck('id_allergen')->toArray();

        if (empty($allergenIds)) {
            return response()->json(Dishes::where('id_restaurant', $restaurant->id)->get(), 200);
        }

        $dishes = Dishes::where('id_restaurant', $restaurant->id)->get();
        $safeDishes = [];
        // Безопасные блюда в конкретном ресторане
        foreach ($dishes as $dish) {
            // Получаем все ингредиенты блюда
            $ingredientIds = DishesIngredients::where('id_dishes', $dish->id)
                ->pluck('id_ingredients')
                ->toArray();
    
            // Проверяем, содержит ли хоть один ингредиент аллергены
            $hasAllergen = IngredientsAllergen::whereIn('id_ingredients', $ingredientIds)
                ->whereIn('id_allergen', $allergenIds)
                ->exists();
    
            if (!$hasAllergen) {
                $safeDishes[] = $dish;
            }
        }
    
        if (empty($safeDishes)) {
            return response()->json(['message' => 'К сожалению, у данного ресторана нет безопасных блюд для вас :('], 200);
        }
    
        return response()->json($safeDishes);
    }
}