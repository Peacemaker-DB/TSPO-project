<?php

namespace App\Http\Controllers;

use App\Models\AnalysisCriterion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CriteriaController extends Controller
{
    public function index(): JsonResponse
    {
        $criteria = AnalysisCriterion::query()
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => $criteria,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'keywords' => ['required', 'array', 'min:1'],
            'keywords.*' => ['required', 'string', 'max:255'],
            'type' => ['required', 'string', Rule::in([
                AnalysisCriterion::TYPE_POSITIVE,
                AnalysisCriterion::TYPE_NEGATIVE,
            ])],
            'weight' => ['required', 'numeric', 'min:0.01', 'max:10'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $criterion = AnalysisCriterion::create([
            'name' => $validated['name'],
            'keywords' => $validated['keywords'],
            'type' => $validated['type'],
            'weight' => $validated['weight'],
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return response()->json([
            'message' => 'Analysis criterion created successfully.',
            'data' => $criterion,
        ], 201);
    }

    public function update(Request $request, AnalysisCriterion $criterion): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'keywords' => ['sometimes', 'array', 'min:1'],
            'keywords.*' => ['required_with:keywords', 'string', 'max:255'],
            'type' => ['sometimes', 'string', Rule::in([
                AnalysisCriterion::TYPE_POSITIVE,
                AnalysisCriterion::TYPE_NEGATIVE,
            ])],
            'weight' => ['sometimes', 'numeric', 'min:0.01', 'max:10'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $criterion->update($validated);

        return response()->json([
            'message' => 'Analysis criterion updated successfully.',
            'data' => $criterion->fresh(),
        ]);
    }

    public function destroy(AnalysisCriterion $criterion): JsonResponse
    {
        /*
         * Физически не удаляем критерий, а выключаем.
         * Это безопаснее, потому что старые analysis results остаются объяснимыми.
         */
        $criterion->update([
            'is_active' => false,
        ]);

        return response()->json([
            'message' => 'Analysis criterion disabled successfully.',
            'data' => $criterion->fresh(),
        ]);
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Создать критерий через Gateway:

   curl -X POST http://localhost:8001/api/analytics/criteria \
     -H "X-Service-Token: local-dev-service-token" \
     -H "Content-Type: application/json" \
     -d "{\"name\":\"Хорошее обслуживание\",\"keywords\":[\"обслуживание\",\"официант\",\"персонал\"],\"type\":\"positive\",\"weight\":2.0}"

2. Получить критерии:

   curl -X GET http://localhost:8001/api/analytics/criteria \
     -H "X-Service-Token: local-dev-service-token"

3. Отключить критерий:

   curl -X DELETE http://localhost:8001/api/analytics/criteria/1 \
     -H "X-Service-Token: local-dev-service-token"

4. После добавления/изменения/отключения критерия нужно запускать пересчёт аналитики.
*/