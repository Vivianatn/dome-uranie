#!/bin/sh
# Lancé à chaque démarrage du conteneur "app".
# Les installs ne font rien si tout est déjà à jour (utile après un git pull).
set -e

composer install --no-interaction

# Base de données : attend MySQL, crée/met à jour les tables, puis importe catalogue, séances et compte équipe
essais=0
until php bin/console dbal:run-sql "SELECT 1" >/dev/null 2>&1; do
  essais=$((essais + 1))
  [ "$essais" -ge 30 ] && echo "MySQL ne répond pas" && exit 1
  sleep 2
done
php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration
php bin/console app:catalogue:importer

npm install
npm run build

# Apache (www-data) doit pouvoir écrire le cache Symfony
mkdir -p var
# "|| true" : certains disques (exFAT) refusent chmod, sans conséquence
chmod -R a+rwX var || true

exec "$@"
