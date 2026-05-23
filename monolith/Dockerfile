FROM php:8.2.12-cli

RUN apt-get update && apt-get install -y \
    git \
    curl \
    zip \
    unzip \
    libonig-dev \
    libxml2-dev \
    libzip-dev \
    libpng-dev \
    && docker-php-ext-install pdo_mysql mbstring zip bcmath \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY . .

RUN mkdir -p \
    bootstrap/cache \
    storage/framework/cache \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs

RUN rm -f bootstrap/cache/*.php

RUN chmod -R 775 bootstrap/cache storage

RUN composer install --no-interaction --prefer-dist --optimize-autoloader --no-scripts

CMD ["sh", "-c", "rm -f bootstrap/cache/*.php && php artisan config:clear && php artisan cache:clear && php artisan package:discover --ansi && php artisan migrate --force --seed && php artisan serve --host=0.0.0.0 --port=8000"]