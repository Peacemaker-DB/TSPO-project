<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\File;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Requests\RestaurantRequest;
use App\Http\Resources\RestaurantResource;
use App\Models\Restaurant;
use App\Models\Dishes;
use App\Models\DishesIngredients;
use App\Models\RestaurantUser;
use App\Mail\RestaurantApproved;
use Illuminate\Support\Facades\Mail;

class RestaurantController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return RestaurantResource::collection(Restaurant::all());
    }
    /**
     * Store a newly created resource in storage.
     */
    public function store(RestaurantRequest $request)
    {
        $data = $request->validated();
        $data['password'] = bcrypt($data['password']);
        $restaurant = Restaurant::create($data);

        return response(new RestaurantResource($restaurant) , 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Restaurant $restaurant)
    {
        return new RestaurantResource($restaurant);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(RestaurantRequest $request, Restaurant $restaurant)
{
    $data = $request->validated();

    $oldRole = $restaurant->role;

    if (isset($data['password'])) {
        $data['password'] = bcrypt($data['password']);
    }

    $restaurant->update($data);

    if ($oldRole === 'no' && isset($data['role']) && $data['role'] === 'restaurants') {
        Mail::to($restaurant->email)->send(new RestaurantApproved($restaurant));
    }

    return new RestaurantResource($restaurant);
}

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Restaurant $restaurant)
    {
        RestaurantUser::where('id_restaurant', $restaurant->id)->delete();
        $dishes = Dishes::where('id_restaurant', $restaurant->id)->get();
        if ($dishes->isNotEmpty()) {

            $dishIds = $dishes->pluck('id')->toArray();

            DishesIngredients::whereIn('id_dishes', $dishIds)->delete();
            foreach ($dishes as $dish) {
                if (File::exists($dish->image)) {
                    File::delete($dish->image);
                }
                $dish->delete();
            }
        }
        if ($restaurant && $restaurant->email) {

            $messageText = "Здравствуйте, {$restaurant->name}!\n\n";
            $messageText .= "Ваш ресторан был удален.\n";
            $messageText .= "Теперь он не доступен в системе для использования.\n\n";

            Mail::raw($messageText, function ($message) use ($restaurant) {
                $message->to($restaurant->email)
                        ->subject('Ваш ресторан был удален из систему');
            });
        }
        $restaurant->delete();
        return response()->noContent();
    }
}
