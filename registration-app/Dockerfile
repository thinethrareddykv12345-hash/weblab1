FROM php:8.2-apache
COPY . /var/www/html/
RUN printf 'DirectoryIndex index.html\n' > /etc/apache2/conf-enabled/index.conf
EXPOSE 80
