FROM php:8.2.12-cli

RUN apt-get update && apt-get install -y \
    git curl zip unzip \
    libonig-dev libxml2-dev libzip-dev \
    && docker-php-ext-install pdo_mysql mbstring zip \
    && pecl install redis \
    && docker-php-ext-enable redis

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY . .

RUN composer install

CMD ["sh", "-c", "php artisan migrate --force --seed && php artisan serve --host=0.0.0.0 --port=8000"]

# ИНСТРУКЦИЯ ПРОВЕРКИ:
#
# 1. Этот Dockerfile используется для Laravel-сервисов:
#    gateway-service
#    parser-service
#    analytics-service
#
# 2. Каждый сервис внутри контейнера слушает порт 8000.
#
# 3. В docker-compose порты будут проброшены наружу так:
#    gateway-service   localhost:8001
#    parser-service    localhost:8002
#    analytics-service localhost:8003