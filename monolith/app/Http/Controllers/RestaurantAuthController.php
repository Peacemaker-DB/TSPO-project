<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Requests\RestaurantLoginRequest;
use App\Http\Requests\RestaurantSignupRequest;
use App\Models\Restaurant;
use App\Mail\NewRestaurantRegistered;
use App\Mail\WelcomeRestaurant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Contracts\JWTSubject;
use Illuminate\Support\Facades\Mail;

class RestaurantAuthController extends Controller
{
    public function signup(RestaurantSignupRequest $request)
    {
        $data = $request->validated();
        /** @var \App\Models\Restaurant $restaurant */
        $restaurant = Restaurant::create([
            'name' => $data['name'],
            'phone_number' => $data['phone_number'],
            'email' => $data['email'],
            'role' => 'no',
            'password' => bcrypt($data['password']),
            'about' => $data['about'],
        ]);

       // Mail::to($restaurant->email)->send(new WelcomeRestaurant($restaurant));
       // Mail::to(env('ADMIN_EMAIL'))->send(new NewRestaurantRegistered($restaurant));

        $token = JWTAuth::fromUser($restaurant);

        return $this->respondWithToken($token);
    }

    public function login(RestaurantLoginRequest $request)
    {
        $credentials = $request->validated();

        if (!$token = Auth::guard('restaurant')->attempt($credentials)) {
            return response([
                'message' => 'Неверный email или пароль',
            ], 422);
        }
        return $this->respondWithToken($token);
    }

    public function logout(Request $request)
    {
        auth('restaurant')->logout();

        return response('', 204);
    }

    protected function respondWithToken($token)
    {
        return response()->json([
            'access_token' => $token,
            'token_type'   => 'bearer',
            'expires_in'   => JWTAuth::factory()->getTTL() * 60,
            'restaurant'   => auth('restaurant')->user()
        ]);
    }
}
