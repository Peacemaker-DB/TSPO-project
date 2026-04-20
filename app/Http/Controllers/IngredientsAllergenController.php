<?php

namespace App\Http\Controllers;

use App\Http\Requests\IngredientsAllergenRequest;
use App\Http\Resources\IngredientsAllergenResource;
use App\Models\IngredientsAllergen;
use Illuminate\Http\Request;


class IngredientsAllergenController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return IngredientsAllergenResource::collection(IngredientsAllergen::all());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(IngredientsAllergenRequest $request)
    {
        $data = $request->validated();
        $ingredientsAllergen = IngredientsAllergen::create($data);

        return response(new IngredientsAllergenResource($ingredientsAllergen), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $ingredientsAllergen = IngredientsAllergen::where("id", $id)->first();
        IngredientsAllergenResource::make($ingredientsAllergen);
        return $ingredientsAllergen;
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(IngredientsAllergenRequest $request, IngredientsAllergen $ingredientsAllergen)
    {
        $data = $request->validated();
        $ingredientsAllergen->update($data);

        return new IngredientsAllergenResource($ingredientsAllergen);
    }


    /**
     * Remove the specified resource from storage.
     */
    public function destroy(IngredientsAllergen $ingredientsAllergen)
    {
        $ingredientsAllergen->delete();
        return response()->noContent();
    }
}
