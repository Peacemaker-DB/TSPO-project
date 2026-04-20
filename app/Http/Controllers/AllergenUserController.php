<?php

namespace App\Http\Controllers;

use App\Http\Requests\AllergenUserRequest;
use App\Http\Resources\AllergenUserResource;
use App\Models\AllergenUser;
use App\Models\Allergen;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
class AllergenUserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return AllergenUserResource::collection(AllergenUser::all());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(AllergenUserRequest $request)
    {
        $data = $request->validated();
        $allergenUser = AllergenUser::create($data);
        if (!empty($allergenUser['id_user'])) {
        $client = \App\Models\User::find($allergenUser->id_user);
        if ($client && $client->email) {
            $allergenName = \App\Models\Allergen::find($allergenUser->id_allergen) ?? '(не указано)';

            $messageText = "Здравствуйте, {$client->name}!\n\n";
            $messageText .= "Ваш аллерген \"{$allergenName->name}\" был добавлен администратором.\n";
            $messageText .= "Теперь он доступен в системе для использования.\n\n";
            $messageText .= "Спасибо за ваше обращение!";

            Mail::raw($messageText, function ($message) use ($client) {
                $message->to($client->email)
                        ->subject('Ваш аллерген добавлен в систему');
            });
        }
    }
        return response(new AllergenUserResource($allergenUser), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $allergenUser = AllergenUser::where("id", $id)->first();
        AllergenUserResource::make($allergenUser);
        return $allergenUser;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(AllergenUserRequest $request, AllergenUser $allergenUser)
{
    $data = $request->validated();
    $allergenUser->update($data);
    error_log($data);
    if (!empty($data['id_user'])) {
        $client = \App\Models\User::find($data['id']);

        if ($client && $client->email) {
            $allergenName = \App\Models\Allergen::find($allergenUser->id_allergen) ?? '(не указано)';

            $messageText = "Здравствуйте, {$client->name}!\n\n";
            $messageText .= "Ваш аллерген \"{$allergenName->name}\" был обновлён администратором.\n";
            $messageText .= "Теперь он доступен в системе для использования.\n\n";
            $messageText .= "Спасибо за ваше обращение!";

            Mail::raw($messageText, function ($message) use ($client) {
                $message->to($client->email)
                        ->subject('Ваш аллерген добавлен в систему');
            });
        }
    }
        return new AllergenUserResource($allergenUser);
}
    /**
     * Remove the specified resource from storage.
     */
    public function destroy(AllergenUser $allergenUser)
    {
        $allergenUser->delete();
        return response()->noContent();
    }
}
