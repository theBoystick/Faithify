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
- Recherche par métadonnées, filtres, thèmes et tri par pertinence; les écoutes ne servent pas au classement.
- Import d’audios, sauvegarde de brouillons, publication conditionnée par les métadonnées et les autorisations.
- Diffusion audio avec requêtes HTTP Range pour la lecture et le déplacement dans la piste; aucune route de téléchargement n’est proposée.
- Signalements, gestion de comptes paroissiaux, propositions de thèmes, dépublication et journal d’audit.

## Prédication trouvée

Un fichier audio local présent dans `Predication/` est importé à la première ouverture de la base comme **brouillon privé**. Son nom et son contenu ne sont pas inclus dans le dépôt GitHub ni dans le déploiement Render. Pour le publier, le responsable devra ajouter l’audio depuis l’espace responsable, compléter les informations requises et confirmer qu’il peut être diffusé.

Les autres prédications de démonstration ne sont pas renvoyées par l’API et ne s’affichent pas en mode serveur.

## Paramètres

Variables facultatives : `FAITHIFY_HOST` (par défaut `127.0.0.1`), `FAITHIFY_PORT` (par défaut `4173`) et `FAITHIFY_MAX_AUDIO_BYTES` (par défaut 600 Mo). Formats audio : WAV, MP3, M4A/MP4, AAC, OGG/Opus et FLAC.

Une copie cohérente de la base, des fichiers stockés et du dossier d’import peut être créée avec `node scripts/backup.mjs`. Elle est enregistrée dans `data/backups`; l’audio source sera aussi copié et peut prendre plusieurs centaines de Mo.

## Limites du MVP local

La base et les fichiers sont stockés sur cet ordinateur; il n’y a ni envoi de courriel d’invitation, ni synchronisation cloud, ni service distant de sauvegarde. Le mot de passe provisoire d’un responsable est remis dans l’interface lors de sa création. Avant une mise en ligne, il faudra déployer le service derrière HTTPS, configurer des sauvegardes et prévoir le renouvellement des mots de passe.

## Déploiement Render

Le dépôt inclut `render.yaml` pour créer le service Node sur le plan gratuit. Relier le dépôt GitHub privé à Render et déployer le blueprint. Render demandera les variables `FAITHIFY_ADMIN_EMAIL` et `FAITHIFY_ADMIN_PASSWORD`; les saisir directement dans Render, jamais dans GitHub ou dans un fichier du dépôt.

Les fichiers locaux `Predication/`, les PDF, `.env`, la base SQLite et les audios stockés sont exclus du dépôt. Le site démarre donc avec un catalogue vide; ajouter ensuite les audios depuis l’espace responsable.

Render Free met le service en veille après 15 minutes sans trafic et efface les fichiers locaux lors des redémarrages. La base SQLite et les fichiers audio ne sont donc pas persistants sur ce plan. Utiliser cette instance pour une démonstration uniquement; ne pas y conserver de données importantes.

