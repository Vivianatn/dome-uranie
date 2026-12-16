**Ports : site → http://localhost:8084 · phpMyAdmin → http://localhost:8085**

# Dôme Uranie — site du planétarium

Symfony 7.4 (backend) + Vue.js 3 (frontend), le tout dans Docker.
**Pas besoin d'installer PHP, Composer, Node ou MySQL** : Docker s'occupe de tout.

| Conteneur    | Rôle                         | Adresse                 |
|--------------|------------------------------|-------------------------|
| `app`        | Le site (Symfony + Vue.js)   | http://localhost:8084   |
| `phpmyadmin` | Voir / gérer la base         | http://localhost:8085   |
| `db`         | Base MySQL `dome-uranie`     | (interne, pas d'accès direct) |

---

## 1. Prérequis (une seule fois)

1. Installer **Docker Desktop** : https://www.docker.com/products/docker-desktop/
   - Sous Windows, accepter l'option **WSL 2**, puis redémarrer le PC.
2. Installer **Git** : https://git-scm.com/
3. **Lancer Docker Desktop** et attendre que la baleine indique « Engine running ».

Vérifier dans un terminal :

```bash
docker --version
docker compose version
```

---

## 2. Installation (4 commandes)

```bash
git clone <URL_DU_DEPOT> dome-uranie
cd dome-uranie
docker compose up -d --build
docker compose logs -f app
```

⏳ **Le premier démarrage prend 3 à 10 minutes** (téléchargement des images, puis `composer install` et `npm install`).
Attendre dans les logs la ligne qui contient **`apache2 -D FOREGROUND`**, puis faire `Ctrl+C` (le site continue de tourner).

✅ Ouvrir http://localhost:8084 : le site Vue est pré-rendu pour rester consultable sans JavaScript et indexable.
✅ Ouvrir http://localhost:8085 : phpMyAdmin.

### Identifiants de la base (développement uniquement)

| Champ          | Valeur        |
|----------------|---------------|
| Serveur        | `db`          |
| Base           | `dome-uranie` (vide pour le moment) |
| Utilisateur    | `uranie`      |
| Mot de passe   | `uranie`      |
| Compte admin   | `root` / `root` |

---

## 3. Travailler au quotidien

| Je veux…                         | Commande |
|----------------------------------|----------|
| Démarrer le projet               | `docker compose up -d` |
| Arrêter le projet                | `docker compose down` |
| Voir les logs du site            | `docker compose logs -f app` |
| Ouvrir un terminal dans le conteneur | `docker compose exec app bash` |
| Recompiler Vue après une modif   | `docker compose exec app npm run build` |
| Recompiler les pages et le pré-rendu | `docker compose exec app npm run build` |
| Lancer une commande Symfony      | `docker compose exec app php bin/console <commande>` |
| Ajouter un paquet PHP            | `docker compose exec app composer require <paquet>` |
| Ajouter un paquet JS             | `docker compose exec app npm install <paquet>` |
| Après un `git pull`              | `docker compose restart app` (réinstalle et recompile tout seul) |

**Les modifications PHP** sont visibles tout de suite (simple rafraîchissement).
**Les modifications Vue** (`assets/`) demandent `npm run build`, qui compile l'application et pré-rend toutes les pages.

> ⚠️ Toujours lancer `composer` et `npm` **dans le conteneur** (avec `docker compose exec app ...`), jamais directement sur ton PC.

### Créer une table dans la base

```bash
docker compose exec app php bin/console make:entity          # crée l'entité (questions guidées)
docker compose exec app php bin/console make:migration       # génère le SQL
docker compose exec app php bin/console doctrine:migrations:migrate   # applique en base
```

La table apparaît ensuite dans phpMyAdmin.

---

## 4. Où est le code ?

```
assets/            -> Vue.js (App.vue = cadre commun, pages/ = pages, router.js = navigation)
scripts/           -> Génération des pages HTML pré-rendues pour le SEO et les accès directs
src/Controller/    -> Contrôleurs Symfony (pages et API)
src/Entity/        -> Entités Doctrine (= tables de la base)
templates/         -> Anciens templates Twig, conservés comme référence
public/images/     -> Images du site (à exporter depuis Figma)
config/            -> Configuration Symfony
migrations/        -> Migrations de base de données
.env               -> Variables (connexion à la base, etc.)
docker/            -> Config Apache + script de démarrage du conteneur
```

Les pages publiques sont composées dans Vue (`assets/pages/`) et naviguées avec Vue Router. `npm run build` génère leur HTML initial dans `public/prerender/` : Symfony le sert pour conserver les URL existantes, l'affichage sans JavaScript et le référencement. Les contrôleurs Symfony restent responsables des routes et de l'API, notamment `/api/hello`.

---

## 5. Problèmes fréquents

**`error during connect` / `Cannot connect to the Docker daemon` / `docker: command not found`**
→ Docker Desktop n'est pas lancé (ou pas installé). Le lancer, attendre « Engine running », réessayer.

**`WSL 2 installation is incomplete` / `Virtualization is not enabled` (Windows)**
→ Dans un PowerShell administrateur : `wsl --install`, puis redémarrer.
Si ça ne suffit pas : activer la virtualisation (VT-x / SVM) dans le BIOS.

**`docker ps` répond `500 Internal Server Error` / Docker plante au démarrage**
→ Souvent le disque `C:` est plein (Docker y stocke ses données et doit pouvoir grossir). Déplacer ces données sur un autre disque : Docker Desktop → ⚙️ Settings → **VM resources** → **Disk image location** → choisir par ex. `E:\DockerData` (créer le dossier avant) → **Apply & restart**.

**`Segmentation fault` ou `exec format error` dans les logs du conteneur**
→ Les images Docker sont abîmées (souvent après un disque plein). Tout supprimer et reconstruire
(⚠️ efface la base de données) :
```bash
docker compose down -v
docker system prune -a -f
docker builder prune -a -f
docker compose up -d --build
```

**`Bind for 0.0.0.0:8084 failed: port is already allocated`**
→ Un autre logiciel utilise le port (WAMP, XAMPP, Skype, un autre projet…). Le fermer, **ou** changer le port dans `docker-compose.yml` (ex. `"8094:80"`) puis `docker compose up -d`.

**Le site ne répond pas / « Connexion impossible » juste après le démarrage**
→ C'est normal au premier lancement : l'installation tourne encore. Regarder `docker compose logs -f app` et attendre `apache2 -D FOREGROUND`.
Le tout premier affichage de la page peut ensuite prendre ~30 secondes (Symfony construit son cache) ; les suivants sont rapides.

**Le conteneur `app` s'arrête tout seul (`Exited`)**
→ Lire l'erreur : `docker compose logs app`. Le plus souvent, c'est un souci réseau pendant `composer install` ou `npm install` : relancer `docker compose up -d`.

**Erreur npm `EPERM` / `symlink` / `Cannot find module @rollup/...`**
→ `node_modules` est rangé dans un volume Docker (certains disques comme l'exFAT ne supportent pas ce dont npm a besoin). Le réinitialiser :
```bash
docker compose down
docker volume rm dome-uranie_node_modules
docker compose up -d
```

**`Permission denied` sur `var/cache` ou `var/log`**
→ `docker compose exec app chmod -R a+rwX var`

**Erreur Symfony bizarre après une modif de config**
→ Vider le cache : `docker compose exec app php bin/console cache:clear`

**phpMyAdmin : `mysqli::real_connect(): (HY000/2002)` ou `Connection refused`**
→ MySQL démarre encore (≈ 30 secondes la première fois). Attendre et rafraîchir.

**`Access denied for user 'uranie'` (après avoir changé les mots de passe dans `docker-compose.yml`)**
→ MySQL garde les anciens identifiants dans son volume. Réinitialiser la base
(⚠️ **efface toutes les données** de la base) :
```bash
docker compose down -v
docker compose up -d
```

**Les modifs Vue n'apparaissent pas**
→ `docker compose exec app npm run build`, puis `Ctrl+F5` dans le navigateur.
(Sous Windows, `npm run watch` ne détecte pas toujours les changements : utiliser `npm run build`.)

**`exec entrypoint.sh: no such file or directory`**
→ Fins de ligne Windows sur le script. Reconstruire l'image : `docker compose up -d --build`.

**Tout est très lent sous Windows**
→ Normal avec un dossier partagé Windows ↔ Docker. Pour aller plus vite : cloner le projet dans WSL (`\\wsl$\Ubuntu\home\...`) plutôt que sur `C:` ou `E:`.

**En dernier recours : tout remettre à zéro**
```bash
docker compose down -v
docker compose up -d --build
```
(⚠️ efface la base de données)
