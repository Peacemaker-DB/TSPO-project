<?php

namespace App\Http\Controllers;

use App\Http\Requests\DishesIngredientsRequest;
use App\Http\Resources\DishesIngredientsResource;
use App\Models\DishesIngredients;
use Illuminate\Http\Request;

class DishesIngredientsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return DishesIngredientsResource::collection(DishesIngredients::all());
    }

    public function store(DishesIngredientsRequest $request)
    {
        $data = $request->validated();
        $dishesIngredients = DishesIngredients::create($data);

        return response(new DishesIngredientsResource($dishesIngredients), 201);
    }

    public function show(string $id)
    {
        $dishesIngredients = DishesIngredients::where("id", $id)->first();
        DishesIngredientsResource::make($dishesIngredients);
        return $dishesIngredients;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(DishesIngredientsRequest $request, DishesIngredients $dishesIngredients)
    {
        $data = $request->validated();
        $dishesIngredients->update($data);

        return new DishesIngredientsResource($dishesIngredients);
    }
   
    /**
     * Remove the specified resource from storage.
     */
    public function destroy(DishesIngredients $dishesIngredients)
    {
        $dishesIngredients->delete();
        return response()->noContent();
    }
}
