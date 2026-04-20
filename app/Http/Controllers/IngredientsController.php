<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Requests\IngredientsRequest;
use App\Models\Ingredients;
use App\Http\Resources\IngredientsResource;
use App\Models\DishesIngredients;
use App\Models\IngredientsAllergen;
use Illuminate\Support\Facades\Mail;
use App\Models\Dishes;
use App\Models\Restaurant;

class IngredientsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return IngredientsResource::collection(Ingredients::all());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(IngredientsRequest $request)
    {
        $ingredient = Ingredients::create($request->validated());

        return new IngredientsResource($ingredient);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $ingredient = Ingredients::where("id", $id)->first();
		IngredientsResource::make($ingredient);
		return $ingredient;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(IngredientsRequest $request, Ingredients $ingredient)
    {
        $ingredient->update($request->validated());
        return new IngredientsResource($ingredient);
    }

    /**
     * Remove the specified resource from storage.
     */
public function destroy(Ingredients $ingredient)
{
    // Найдём все блюда, содержащие этот ингредиент
    $dishIds = DishesIngredients::where('id_ingredients', $ingredient->id)->pluck('id_dishes');

    // Удалим связи с ингредиентом
    DishesIngredients::where('id_ingredients', $ingredient->id)->delete();
    IngredientsAllergen::where('id_ingredients', $ingredient->id)->delete();

    // Удалим сам ингредиент
    $ingredient->delete();

    // Отправим письма каждому ресторану, чьи блюда были затронуты
    foreach ($dishIds as $dishId) {
        $dish = Dishes::find($dishId);
        if (!$dish) {
            continue;
        }

        $restaurant = Restaurant::find($dish->id_restaurant);
        if ($restaurant && $restaurant->email) {
            $dishName = $dish->name ?? '(не указано)';
            $ingredientName = $ingredient->name ?? '(не указано)';

            $messageText = "Здравствуйте, {$restaurant->name}!\n\n";
            $messageText .= "Из вашего блюда \"{$dishName}\" был удалён ингредиент \"{$ingredientName}\".\n";
            $messageText .= "Пожалуйста, проверьте актуальность информации о блюде.\n\n";

            Mail::raw($messageText, function ($message) use ($restaurant) {
                $message->to($restaurant->email)
                        ->subject('Обновление состава блюда');
            });
        }
    }

    return response()->noContent();
}
}
