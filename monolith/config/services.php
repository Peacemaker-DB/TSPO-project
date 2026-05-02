<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'mailgun' => [
        'domain' => env('MAILGUN_DOMAIN'),
        'secret' => env('MAILGUN_SECRET'),
        'endpoint' => env('MAILGUN_ENDPOINT', 'api.mailgun.net'),
        'scheme' => 'https',
    ],

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'gateway' => [
        'url' => env('GATEWAY_SERVICE_URL', 'http://gateway-service:8000'),
    ],

    'internal' => [
        'token' => env('INTERNAL_SERVICE_TOKEN'),
    ],
];
/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Очистить кэш конфига:

   docker compose exec app php artisan config:clear

2. Проверить через tinker:

   docker compose exec app php artisan tinker

3. В tinker:

   config('services.gateway.url');
   config('services.internal.token');

4. Ожидаемо:

   http://gateway-service:8000
   local-dev-service-token
*/