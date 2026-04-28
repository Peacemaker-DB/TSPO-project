<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Requests\AllergenRequest;
use App\Models\Allergen;
use App\Http\Resources\AllergenResource;
use App\Models\AllergenUser;
use App\Models\IngredientsAllergen;
use Illuminate\Support\Facades\Mail;

class AllergenController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return AllergenResource::collection(Allergen::all());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(AllergenRequest $request)
    {
        $allergen = Allergen::create($request->validated());
        $matchingIngredients = \App\Models\Ingredient::where('name', 'like', '%' . $allergen->name . '%')->get();
        foreach ($matchingIngredients as $ingredient) {
        \App\Models\IngredientsAllergen::create([
            'id_ingredient' => $ingredient->id,
            'id_allergen' => $allergen->id,
        ]);
    }
        return new AllergenResource($allergen);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $allergen = Allergen::where("id", $id)->first();
		AllergenResource::make($allergen);
		return $allergen;
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(AllergenRequest $request, Allergen $allergen)
    {
        $allergen->update($request->validated());
        return new AllergenResource($allergen);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Allergen $allergen)
    {
        IngredientsAllergen::where('id_allergen', $allergen->id)->delete();
        AllergenUser::where('id_allergen', $allergen->id)->delete();
        $allergen->delete();
        return response()->noContent();
    }

    public function requestAllergen(Request $request)
    {
        $request->validate([
            'user_id' => 'required|int|exists:users,id',
            'allergen_name' => 'required|string|max:255',
        ]);
        error_log($request);
        $user = \App\Models\User::find($request->user_id);
        error_log($user);
        $allergenName = $request->allergen_name;

        Mail::raw("Пользователь {$user->name} (ID: {$user->id}) запросил добавление аллергена: {$allergenName}", function ($message) {
            $message->to(env('ADMIN_EMAIL'))->subject('Запрос на добавление аллергена');
        });

        return response()->json(['message' => 'Запрос отправлен'], 200);
    }
}
