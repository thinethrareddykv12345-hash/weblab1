FROM php:8.2-apache
COPY registration-app/ /var/www/html/
RUN printf 'DirectoryIndex index.html\n' > /etc/apache2/conf-enabled/index.conf
EXPOSE 80
