#!/bin/sh
# Lancé à chaque démarrage du conteneur "app".
# Les installs ne font rien si tout est déjà à jour (utile après un git pull).
set -e

composer install --no-interaction
npm install
npm run build

# Apache (www-data) doit pouvoir écrire le cache Symfony
mkdir -p var
# "|| true" : certains disques (exFAT) refusent chmod, sans conséquence
chmod -R a+rwX var || true

exec "$@"
