<?php
namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DishesController;
use App\Http\Controllers\RestaurantController;
use App\Http\Controllers\AllergenController;
use App\Http\Controllers\IngredientsController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DishesIngredientsController;
use App\Http\Controllers\IngredientsAllergenController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/
Route::prefix('user')->group(function () {
    Route::post('/signup', [AuthController::class, 'signup']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::middleware('auth:api')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/safe_dishes/{restaurant}', [SafeDishesController::class, 'safeDishes']);
        Route::apiResource('dishes', DishesController::class);
        Route::apiResource('dishes_ingredients', DishesIngredientsController::class);
        Route::apiResource('restaurant', RestaurantController::class);
        Route::apiResource('ingredients', IngredientsController::class);
        Route::apiResource('allergens', AllergenController::class);
        Route::post('/allergens/request-allergen', [AllergenController::class, 'requestAllergen']);
        Route::apiResource('allergen_user', AllergenUserController::class);
        Route::apiResource('users', UserController::class);
    });
});

Route::prefix('restaurant')->group(function () {
    Route::post('/signup', [RestaurantAuthController::class, 'signup']);
    Route::post('/login', [RestaurantAuthController::class, 'login']);
    Route::middleware('auth:restaurant')->group(function () {
        Route::post('/logout', [RestaurantAuthController::class, 'logout']);
        Route::apiResource('allergens', AllergenController::class);
        Route::apiResource('users', UserController::class);
        Route::apiResource('dishes', DishesController::class);
        Route::apiResource('restaurant', RestaurantController::class);
        Route::apiResource('ingredients', IngredientsController::class);
        Route::apiResource('dishes_ingredients', DishesIngredientsController::class);
        Route::apiResource('ingredients_allergens', IngredientsAllergenController::class);
        Route::apiResource('allergen_user', AllergenUserController::class);
        Route::apiResource('safe_dishes', SafeDishesController::class);
    });
});

Route::group(['namespace' => 'App\Http\Controllers'], function () {
    Route::middleware(['auth:api', 'admin.user'])->group(function (){
        Route::apiResource('allergens', AllergenController::class);
        Route::apiResource('users', UserController::class);
        Route::apiResource('dishes', DishesController::class);
        Route::apiResource('restaurant', RestaurantController::class);
        Route::apiResource('ingredients', IngredientsController::class);
        Route::apiResource('dishes_ingredients', DishesIngredientsController::class);
        Route::apiResource('ingredients_allergens', IngredientsAllergenController::class);
        Route::apiResource('allergen_user', AllergenUserController::class);
        Route::apiResource('safe_dishes', SafeDishesController::class);
    });
});

