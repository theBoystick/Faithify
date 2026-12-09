# Faithify — front-end et backend local

Faithify est une bibliothèque web de prédications audio avec un catalogue public, un espace paroisse et une console de modération. Le prototype utilise le style sombre et éditorial de la maquette, avec une navigation latérale repliable, des icônes SVG et un lecteur audio.

## Démarrer

Node.js 22 ou plus récent est nécessaire. Aucune dépendance npm n’est requise.

```powershell
node server.mjs
```

Pour utiliser les paramètres d’un fichier `.env`, copier `.env.example` vers `.env` puis lancer `.\start-faithify.ps1` dans PowerShell.

Ouvrir ensuite [http://127.0.0.1:4173](http://127.0.0.1:4173). Le serveur reste local à l’ordinateur. Pour arrêter le serveur, utiliser `Ctrl+C` dans la fenêtre qui l’exécute.

Au tout premier démarrage, un compte administrateur local est créé et son mot de passe temporaire est affiché une seule fois dans le terminal : `admin@faithify.local`. Garder ce mot de passe privé. La base est conservée dans `data/faithify.sqlite`.

## Backend inclus

- API HTTP en Node.js et base SQLite persistante.
- Connexion par session, mots de passe hachés avec scrypt, rôles administrateur et responsable de paroisse.
- Catalogue public limité aux audios publiés après confirmation des droits par le responsable.
- Recherche par métadonnées et filtres (paroisse, langue, thème et date); les écoutes ne servent pas au classement.
- Import d’audios, sauvegarde de brouillons, publication conditionnée par les métadonnées et les autorisations.
- Diffusion audio avec requêtes HTTP Range pour la lecture et le déplacement dans la piste; aucune route de téléchargement n’est proposée.
- Signalements, gestion de comptes paroissiaux, propositions de thèmes, dépublication et journal d’audit.

## Prédication trouvée

Un fichier audio local présent dans `Predication/` est importé à la première ouverture de la base comme **brouillon privé**. Son nom et son contenu ne sont pas inclus dans le dépôt GitHub ni dans le déploiement Render. Pour le publier, le responsable devra ajouter l’audio depuis l’espace responsable, compléter les informations requises et confirmer qu’il peut être diffusé.

Le frontend ne fournit pas de fausses prédications : il affiche les données publiées de l’API. Voir INTEGRATION-DESIGN.md pour la nouvelle interface et ses limites.

## Paramètres

Variables facultatives : `FAITHIFY_HOST` (par défaut `127.0.0.1`), `FAITHIFY_PORT` (par défaut `4173`) et `FAITHIFY_MAX_AUDIO_BYTES` (par défaut 600 Mo). Formats audio : WAV, MP3, M4A/MP4, AAC, OGG/Opus et FLAC.

Une copie cohérente de la base, des fichiers stockés et du dossier d’import peut être créée avec `node scripts/backup.mjs`. Elle est enregistrée dans `data/backups`; l’audio source sera aussi copié et peut prendre plusieurs centaines de Mo.

## Limites du MVP local

La base et les fichiers sont stockés sur cet ordinateur; il n’y a ni envoi de courriel d’invitation, ni synchronisation cloud, ni service distant de sauvegarde. Le mot de passe provisoire d’un responsable est remis dans l’interface lors de sa création. Avant une mise en ligne, il faudra déployer le service derrière HTTPS, configurer des sauvegardes et prévoir le renouvellement des mots de passe.

## Déploiement sur Render (Web Service + Google Drive)

Le fichier `render.yaml` configure Faithify en Web Service Node.js sur Render :

1. Pousser le dépôt sur GitHub (privé ou public).
2. Sur Render, créer un **Web Service** (ou **Blueprint** via `render.yaml`) avec la commande `node server.mjs` et le health check `/api/health`.
3. Ajouter les variables d’environnement dans Render :
   - `NODE_ENV` = `production`
   - `FAITHIFY_HOST` = `0.0.0.0`
   - `FAITHIFY_ADMIN_EMAIL` = votre adresse administrateur
   - `FAITHIFY_ADMIN_PASSWORD` = un mot de passe unique et privé
   - `FAITHIFY_DRIVE_DB_URL` = (optionnel) le lien de partage Google Drive de votre fichier `faithify.sqlite` (« Tous les utilisateurs disposant du lien »).
4. **Charger la base depuis Google Drive** : si `FAITHIFY_DRIVE_DB_URL` est défini et que le disque de Render est vide au démarrage, `server.mjs` télécharge automatiquement `faithify.sqlite` depuis ce lien avant d’ouvrir la base. Depuis la console **Administration**, un bouton **Télécharger faithify.sqlite** permet d’exporter les modifications puis de remplacer la version sur Google Drive (« Gérer les versions > Importer une nouvelle version ») sans changer le lien.
5. **Audios sur Google Drive** : dans **Ajouter une prédication**, vous pouvez coller un lien Google Drive partagé (« Tous les utilisateurs disposant du lien ») au lieu d’importer un fichier local ; `server.mjs` diffuse alors l’audio en streaming continu via `/api/sermons/:id/audio` (avec prise en charge des requêtes `Range`).

## Déploiement Azure App Service (optionnel)

Créer une Web App Linux avec Node.js 22 ou plus récent et la commande de démarrage `node server.mjs`. Dans **Configuration > Application settings**, ajouter :

- `NODE_ENV` = `production`
- `FAITHIFY_HOST` = `0.0.0.0`
- `FAITHIFY_DATA_DIR` = `/home/faithify/data`
- `FAITHIFY_AUDIO_DIR` = `/home/faithify/audio`
- `FAITHIFY_ADMIN_EMAIL` = l’adresse du compte administrateur
- `FAITHIFY_ADMIN_PASSWORD` = un mot de passe unique et privé
- `WEBSITES_ENABLE_APP_SERVICE_STORAGE` = `true`

Laisser le stockage `/home` de l’App Service activé pour conserver la base SQLite et les audios. Garder une seule instance pour cette version SQLite. La base et les fichiers audio locaux sont exclus du dépôt : le site démarrera avec un catalogue vide.

Dans **Settings > Secrets and variables > Actions** du dépôt GitHub privé, ajouter `AZURE_WEBAPP_NAME` et `AZURE_WEBAPP_PUBLISH_PROFILE`. Le workflow `.github/workflows/deploy-azure.yml` déploiera ensuite chaque push sur `main`. Saisir le mot de passe administrateur uniquement dans les paramètres Azure, jamais dans GitHub ni dans un fichier du dépôt.

## GitHub Pages avec le backend sur un ordinateur

Le workflow `.github/workflows/deploy-pages.yml` publie uniquement l’interface web. La base SQLite, le serveur Node.js et les fichiers audio restent sur l’ordinateur qui exécute Faithify.

Pour rendre l’API accessible au site public, configurer un tunnel Cloudflare vers `http://127.0.0.1:4173`, avec un sous-domaine HTTPS dédié à l’API, par exemple `api.votre-domaine`. Le tunnel ne nécessite pas d’ouvrir un port entrant sur la box, mais l’ordinateur et sa connexion Internet doivent rester actifs. Seul le port local de Faithify est publié par le tunnel.

Le workflow Pages utilise `https://api.faithify.studio` pour l’API. Dans le fichier `.env` local, définir `FAITHIFY_ALLOWED_ORIGINS` avec les origines du site GitHub Pages et du domaine personnalisé. Ne jamais publier `.env` ni le mot de passe administrateur.

Si un domaine Name.com est utilisé, sa zone DNS devra être gérée par Cloudflare pour associer le sous-domaine API au tunnel et le domaine du site à GitHub Pages. Le domaine doit aussi être ajouté dans les paramètres Pages du dépôt.

Les audios existants restent diffusés depuis l’ordinateur. L’envoi d’un nouveau fichier audio de plus de 100 Mo à travers Cloudflare peut dépasser la limite de requête de l’offre gratuite ; pour ces gros fichiers, le formulaire peut utiliser les liens Google Drive déjà pris en charge par le backend.

