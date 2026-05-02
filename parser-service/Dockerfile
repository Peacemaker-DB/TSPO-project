FROM php:8.2.12-cli

RUN apt-get update && apt-get install -y \
    git curl zip unzip ca-certificates \
    nodejs npm \
    libonig-dev libxml2-dev libzip-dev \
    && docker-php-ext-install pdo_mysql mbstring zip \
    && pecl install redis \
    && docker-php-ext-enable redis

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY package*.json ./

RUN npm install

RUN npx playwright install --with-deps chromium

COPY . .

RUN composer install

CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]

# ИНСТРУКЦИЯ ПРОВЕРКИ:
#
# 1. Пересобрать Parser Service:
#    docker compose build --no-cache parser-service
#
# 2. Запустить:
#    docker compose up -d parser-service
#
# 3. Проверить Node:
#    docker compose exec parser-service node -v
#
# 4. Проверить npm:
#    docker compose exec parser-service npm -v
#
# 5. Проверить Playwright:
#    docker compose exec parser-service npx playwright --version
#
# 6. Проверить реальный Яндекс-парсер:
#    docker compose exec parser-service node node-parsers/yandex-maps-parser.mjs --url "ССЫЛКА_НА_ЯНДЕКС_КАРТЫ" --limit 5 --headless true