<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class RestaurantRequest extends FormRequest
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
                'name' => 'required|string|max:55',
                'phone_number' => 'required|string|max:15',
                'role' => 'required|string|in:restaurants,no',
                'email' => 'required|email|unique:restaurant,email',
                'password' => [
                    'required',
                    Password::min(8)
                        ->letters()
                        ->symbols(),
                ],
                'about' => 'required|string|max:9999'
            ];
        } elseif (request()->isMethod('put') || request()->isMethod('patch')) {
            return [
                'name' => 'required|string|max:55',
                'phone_number' => 'required|string|max:15',
                'role' => 'required|string|in:restaurants',
                'email' => 'required|email|unique:restaurant,email,'.$this->id,
                'password' => [
                    'confirmed',
                    Password::min(8)
                        ->letters()
                        ->symbols(),
                ],
                'about' => 'required|string|max:9999'
            ];
        }
        else{
            return [
                'name' => 'string|max:55',
            ];
        }
    }
}
