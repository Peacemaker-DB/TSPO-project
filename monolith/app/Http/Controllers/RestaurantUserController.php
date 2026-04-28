<?php

namespace App\Http\Controllers;

use App\Http\Requests\RestaurantUserRequest;
use App\Http\Resources\RestaurantUserResource;
use App\Models\Restaurant;
use App\Models\RestaurantUser;
use Illuminate\Http\Request;

class RestaurantUserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return RestaurantUserResource::collection(RestaurantUser::all());
    }


    /**
     * Store a newly created resource in storage.
     */
    public function store(RestaurantUserRequest $request)
    {
        $data = $request->validated();
        $restaurantUser = RestaurantUser::create($data);

        return response(new RestaurantUserResource($restaurantUser), 201);
    }


    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $restaurantUser = RestaurantUser::where("id", $id)->first();
        RestaurantUserResource::make($restaurantUser);
        return $restaurantUser;
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(RestaurantUserRequest $request, RestaurantUser $restaurantUser)
    {
        $data = $request->validated();
        $restaurantUser->update($data);

        return new RestaurantUserResource($restaurantUser);
    }
    /**
     * Remove the specified resource from storage.
     */
    public function destroy(RestaurantUser $restaurantUser)
    {
        $restaurantUser->delete();
        return response()->noContent();
    }
}
