<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    */

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'resend' => [
        'key' => env('RESEND_KEY'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'internal' => [
        'token' => env('INTERNAL_SERVICE_TOKEN'),
    ],

];

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. В docker-compose.yml у parser-service уже должно быть:
   INTERNAL_SERVICE_TOKEN=local-dev-service-token

2. Выполнить:
   docker compose exec parser-service php artisan config:clear

3. Проверить:
   docker compose exec parser-service php artisan tinker

4. В tinker:
   config('services.internal.token');

5. Ожидаемый ответ:
   local-dev-service-token
*/