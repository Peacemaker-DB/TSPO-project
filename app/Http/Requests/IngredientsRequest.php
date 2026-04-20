<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class IngredientsRequest extends FormRequest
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
            error_log('Это отладочное сообщение');
            return [
                
                'name' => 'required|string|max:50',
                'type' => 'required|string|max:30',
            ];
        } else {
            return [
                'name' => 'string|max:50',
                'type' => 'string|max:30',
            ];
        }
    }
}
