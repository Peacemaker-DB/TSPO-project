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
    
    'internal' => [
        'token' => env('INTERNAL_SERVICE_TOKEN'),
    ],

    'monolith' => [
        'internal_url' => env('MONOLITH_INTERNAL_URL', 'http://app:8000'),
    ],

    'nlp' => [
        'url' => env('NLP_SERVICE_URL', 'http://nlp-service:8000'),
    ],
];

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. В docker-compose.yml у analytics-service должны быть переменные:

   MONOLITH_INTERNAL_URL=http://app:8000
   NLP_SERVICE_URL=http://nlp-service:8000
   INTERNAL_SERVICE_TOKEN=local-dev-service-token

2. Очистить config cache:

   docker compose exec analytics-service php artisan config:clear

3. Проверить через tinker:

   docker compose exec analytics-service php artisan tinker

4. В tinker:

   config('services.monolith.internal_url');
   config('services.nlp.url');
   config('services.internal.token');

5. Ожидаемые значения:

   http://app:8000
   http://nlp-service:8000
   local-dev-service-token
*/