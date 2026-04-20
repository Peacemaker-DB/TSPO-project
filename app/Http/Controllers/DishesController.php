<?php

namespace App\Http\Controllers;

use App\Http\Requests\DishesRequest;
use App\Models\Dishes;
use App\Http\Resources\DishesResource;
use Illuminate\Support\Facades\File;
use App\Models\DishesIngredients;
use Illuminate\Support\Facades\Mail;
use App\Models\Restaurant;

class DishesController extends Controller
{
    /**
     * Display a listing of the resource.
     */
public function index()
{
    $perPage = request()->get('per_page', 10);
    $query = Dishes::query();

    if ($restaurantId = request()->get('id_restaurant')) {
        if ($restaurantId !== 'all') {
            $query->where('id_restaurant', $restaurantId);
        }
    }

    if ($name = request()->get('name')) {
        $query->where('name', 'like', "%$name%");
    }

    if ($type = request()->get('type')) {
        $query->where('type', 'like', "%$type%");
    }

    return DishesResource::collection($query->paginate($perPage));
}

    /**
     * Store a newly created resource in storage.
     */
    public function store(DishesRequest $dishes)
    {
        $filename = NULL;
        $path = NULL;
		if($dishes->has('image')){


            $file = $dishes->file('image');
            $extension = $file->getClientOriginalExtension();

            $filename = time().'.'.$extension;

            $path = 'uploads/category/';

            $file->move($path, $filename);
        }
        $dishes = Dishes::create($dishes->validated() + ["image" => $path.$filename]);
        return response()->json($dishes, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $dishes = Dishes::where("id", $id)->first();
		DishesResource::make($dishes);
		return $dishes;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(DishesRequest $request, Dishes $dish)
    {
        $filename = NULL;
        $path = NULL;
        error_log($request);
        error_log($dish);
        if($request->has('image')){
            error_log(1);
            $file = $request->file('image');
            $extension = $file->getClientOriginalExtension();

            $filename = time().'.'.$extension;

            $path = 'uploads/category/';
            $file->move($path, $filename);

            if(File::exists($dish->image)){
                File::delete($dish->image);
            }
            $dish->update($request->validated() + ['image' => $path.$filename]);
        } else {
        error_log(2);
        $dish->update($request->validated() ); 
    }
        $restaurant = \App\Models\Restaurant::find($dish->id_restaurant);
        error_log(3);
        if ($restaurant && $restaurant->email) {
            $dishName = $dish->name ?? '(не указано)';

            $messageText = "Здравствуйте, {$restaurant->name}!\n\n";
            $messageText .= "Ваше блюдо - \"{$dishName}\" было добавлено.\n";
            $messageText .= "Теперь он доступен в системе для использования.\n\n";

            Mail::raw($messageText, function ($message) use ($restaurant) {
                $message->to($restaurant->email)
                        ->subject('Ваше блюдо добавлен в систему');
            });
        }
        return DishesResource::make($dish);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Dishes $dish)
    {
		if(File::exists($dish->image)){
            File::delete($dish->image);
        }
        $restaurant = \App\Models\Restaurant::find($dish->id_restaurant);
        if ($restaurant && $restaurant->email) {
            $dishName = $dish->name ?? '(не указано)';

            $messageText = "Здравствуйте, {$restaurant->name}!\n\n";
            $messageText .= "Ваше блюдо - \"{$dishName}\" было удалено.\n";
            $messageText .= "Теперь он не доступен в системе для использования.\n\n";

            Mail::raw($messageText, function ($message) use ($restaurant) {
                $message->to($restaurant->email)
                        ->subject('Ваше блюдо было удалено из систему');
            });
        }
        DishesIngredients::where('id_dishes', $dish->id)->delete();
        $dish->delete();
        return response()->noContent();
    }
}
