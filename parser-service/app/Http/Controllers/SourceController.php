<?php

namespace App\Http\Controllers;

use App\Models\RestaurantSource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SourceController extends Controller
{
    public function index(int $restaurantId): JsonResponse
    {
        $sources = RestaurantSource::query()
            ->where('restaurant_id', $restaurantId)
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => $sources,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $availableSources = array_keys(config('parser.sources'));

        $validated = $request->validate([
            'restaurant_id' => ['required', 'integer', 'min:1'],
            'source_name' => ['required', 'string', Rule::in($availableSources)],
            'source_url' => ['required', 'string', 'max:5000'],
            'parse_limit' => ['nullable', 'integer', 'min:1', 'max:100'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $source = RestaurantSource::create([
            'restaurant_id' => $validated['restaurant_id'],
            'source_name' => $validated['source_name'],
            'source_url' => $validated['source_url'],
            'parse_limit' => $validated['parse_limit'] ?? config('parser.default_limit', 10),
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return response()->json([
            'message' => 'Restaurant source created successfully.',
            'data' => $source,
        ], 201);
    }

    public function update(Request $request, RestaurantSource $source): JsonResponse
    {
        $availableSources = array_keys(config('parser.sources'));

        $validated = $request->validate([
            'restaurant_id' => ['sometimes', 'integer', 'min:1'],
            'source_name' => ['sometimes', 'string', Rule::in($availableSources)],
            'source_url' => ['sometimes', 'string', 'max:5000'],
            'parse_limit' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $source->update($validated);

        return response()->json([
            'message' => 'Restaurant source updated successfully.',
            'data' => $source->fresh(),
        ]);
    }

    public function destroy(RestaurantSource $source): JsonResponse
    {
        /*
         * Для учебного проекта безопаснее не удалять источник физически,
         * а выключать его. Так сохраняется история привязки.
         */
        $source->update([
            'is_active' => false,
        ]);

        return response()->json([
            'message' => 'Restaurant source disabled successfully.',
            'data' => $source->fresh(),
        ]);
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Добавить источник через Gateway:

   curl -X POST http://localhost:8001/api/parser/sources \
     -H "X-Service-Token: local-dev-service-token" \
     -H "Content-Type: application/json" \
     -d "{\"restaurant_id\":1,\"source_name\":\"yandex_maps\",\"source_url\":\"https://yandex.ru/maps/example\",\"parse_limit\":5}"

2. Получить источники ресторана:

   curl -X GET http://localhost:8001/api/parser/sources/1 \
     -H "X-Service-Token: local-dev-service-token"

3. Отключить источник:

   curl -X DELETE http://localhost:8001/api/parser/sources/1 \
     -H "X-Service-Token: local-dev-service-token"

4. Поддерживаемые source_name:
   - yandex_maps
   - otzovik
*/