CREATE DATABASE IF NOT EXISTS your_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS reviews_services_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

GRANT ALL PRIVILEGES ON your_db.* TO 'laravel'@'%';
GRANT ALL PRIVILEGES ON reviews_services_db.* TO 'laravel'@'%';

FLUSH PRIVILEGES;