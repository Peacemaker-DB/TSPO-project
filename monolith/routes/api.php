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
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\Internal\InternalDataController;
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
        Route::post('/reviews', [ReviewController::class, 'store']);
Route::get('/restaurants/{restaurant}/reviews', [ReviewController::class, 'restaurantReviews']);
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
        Route::get('/reviews/me', [ReviewController::class, 'myRestaurantReviews']);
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

Route::prefix('internal')
    ->middleware('service.token')
    ->group(function () {
        Route::get('/restaurants', [InternalDataController::class, 'restaurants']);
        Route::get('/restaurants/{restaurant}/reviews', [InternalDataController::class, 'restaurantReviews']);
    });

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Проверить список маршрутов:
   docker compose exec app php artisan route:list

2. Должны появиться маршруты:

   POST api/user/reviews
   GET  api/user/restaurants/{restaurant}/reviews
   GET  api/restaurant/reviews/me
   GET  api/internal/restaurants
   GET  api/internal/restaurants/{restaurant}/reviews

3. Если route:list падает с ошибкой Class not found,
   проверь, что вверху routes/api.php добавлены:

   use App\Http\Controllers\ReviewController;
   use App\Http\Controllers\Internal\InternalDataController;
*/