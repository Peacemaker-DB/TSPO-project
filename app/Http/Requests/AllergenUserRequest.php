<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AllergenUserRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        if (request()->isMethod('post')) {
            return [
                'id_allergen' => 'required|int|exists:allergens,id',
                'id_user' => 'required|int|exists:users,id',
            ];
        } else {
            return [
                'id_allergen' => 'int|exists:allergens,id',
                'id_user' => 'int|exists:users,id',
            ];
        }
    }
}
