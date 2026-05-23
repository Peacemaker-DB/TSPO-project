FROM php:8.2.12-cli

RUN apt-get update && apt-get install -y \
    git \
    curl \
    zip \
    unzip \
    ca-certificates \
    libonig-dev \
    libxml2-dev \
    libzip-dev \
    libpng-dev \
    && docker-php-ext-install pdo_mysql mbstring zip bcmath \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y nodejs \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY . .

RUN mkdir -p \
    bootstrap/cache \
    storage/framework/cache \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs

RUN chmod -R 777 bootstrap/cache storage

RUN composer install --no-interaction --prefer-dist --optimize-autoloader --no-scripts

RUN if [ -f package.json ]; then npm install; fi

RUN if [ -f package.json ]; then npx playwright install --with-deps chromium; fi

EXPOSE 8000

CMD ["sh", "-c", "rm -f bootstrap/cache/*.php && php artisan config:clear && php artisan package:discover --ansi && php artisan migrate --force && php artisan queue:work redis --tries=3 --timeout=120 & php artisan serve --host=0.0.0.0 --port=8000"]