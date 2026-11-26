FROM php:8.2-apache

RUN docker-php-ext-install pdo pdo_mysql \
    && pecl install redis-6.1.0 \
    && docker-php-ext-enable redis

WORKDIR /var/www/html
COPY . /var/www/html/

RUN chown -R www-data:www-data /var/www/html

EXPOSE 80
