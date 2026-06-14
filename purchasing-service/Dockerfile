FROM php:8.3-fpm-alpine

# Install extensions yang diperlukan Laravel
RUN docker-php-ext-install pdo pdo_mysql

# Install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www

# Copy seluruh source code service
COPY . .

# Run composer install
RUN composer install --no-interaction --optimize-autoloader

EXPOSE 8000
CMD php artisan serve --host=0.0.0.0 --port=8000