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

    'microservices' => [
        'parser' => env('PARSER_SERVICE_URL', 'http://parser-service:8000'),
        'analytics' => env('ANALYTICS_SERVICE_URL', 'http://host.docker.internal:8003'),
    ],
];
/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Проверить, что в docker-compose.yml у gateway-service есть переменные:

   PARSER_SERVICE_URL=http://parser-service:8000
   ANALYTICS_SERVICE_URL=http://analytics-service:8000
   INTERNAL_SERVICE_TOKEN=local-dev-service-token

2. После изменения выполнить:

   docker compose exec gateway-service php artisan config:clear

3. Проверить через tinker:

   docker compose exec gateway-service php artisan tinker

4. В tinker выполнить:

   config('services.microservices.parser');
   config('services.microservices.analytics');
   config('services.internal.token');

5. Ожидаемые значения:

   http://parser-service:8000
   http://analytics-service:8000
   local-dev-service-token
*/