# Faithify — nouveau frontend issu de la maquette

Le frontend public a été **remplacé** : `index.html`, `styles.css` et `app.js` utilisent la structure et les styles de la maquette `temp`, adaptés aux données et aux API Faithify. Sur ordinateur, la bibliothèque, la page centrale, le panneau d'information et le lecteur conservent la disposition en trois colonnes. Sur mobile, l'accueil, la barre flottante, le mini-lecteur et la fiche de prédication reprennent la maquette. Les contenus affichés viennent de l'API ; la couverture générique est seulement un visuel de remplacement. Il n'y a pas de fausses prédications lorsque le catalogue est vide. L'onglet « Thèmes » remplace le faux onglet Radio de la maquette, car aucune API radio n'existe dans le projet.

## Installation

1. Sauvegarder la base et les dossiers audio/images existants ; tester sur une copie avant toute mise en production.
2. Copier les fichiers de cette archive dans le projet existant, en conservant votre `.env`, `data/faithify.sqlite` et les fichiers `storage/`. L'archive ne contient pas ces données ni les audios d'origine. Elle ne modifie pas le projet Drive.
3. Utiliser Node.js 22.13 ou plus récent et démarrer avec `node server.mjs` ; sous PowerShell, `./start-faithify.ps1` charge les variables du fichier `.env` si présent. Le serveur applique automatiquement la migration `cover_path` et crée la table `listener_items` sans supprimer les données existantes. 
4. Par défaut, `config.js` appelle l'API sur la même origine. Pour un frontend séparé, utiliser `FAITHIFY_API_URL` lors de `node scripts/build-pages.mjs`, et configurer les origines autorisées, HTTPS et les cookies côté serveur. Certains navigateurs bloquent les cookies tiers : privilégier une même origine ou un proxy.

## Fonctionnalités reliées

Catalogue publié, recherche et filtres, détail, lecteur, couverture, navigation, partage par lien, favoris, écoute ultérieure, thèmes enregistrés, prédicateurs suivis et reprise de lecture. L'espace responsable est également reconstruit : connexion, import et publication d'audio et image, brouillons, propositions de thèmes, signalements et écran administrateur.

Les favoris, éléments enregistrés et positions d'écoute sont stockés dans SQLite, associés à un identifiant aléatoire dans un cookie de navigateur, sans compte visiteur. Ils persistent sur ce navigateur tant que le cookie et la base existent ; ils ne sont **pas synchronisés entre appareils** et sont perdus pour ce navigateur si son cookie est supprimé. Prévoir une politique de confidentialité et de conservation adaptée avant déploiement. Les comptes responsable/admin restent distincts de cette bibliothèque visiteur.

## Fichiers et sauvegardes

Une couverture JPEG, PNG ou WebP (maximum 5 Mo) peut être ajoutée à une prédication. Le fichier est dans `storage/images` ou `FAITHIFY_IMAGE_DIR` et sa référence figure en base ; les couvertures des brouillons sont protégées. Les fichiers audio se trouvent dans `storage/audio` ou le chemin configuré, ou sont des liens Drive valides. `node scripts/backup.mjs` sauvegarde la base, les fichiers audio et les couvertures : ces répertoires doivent être persistants en production. Une simple exportation SQLite ne contient pas les médias.

## Vérifications et limites

Tests effectués sur une base isolée : navigation mobile/desktop, recherche, filtres, favoris et liste « Pour plus tard » après rechargement, suivi de prédicateur et thème, lien direct, lecture et reprise avec audio WAV silencieux, connexion administrateur, publication réelle d'un audio et d'une image via le formulaire, signalement, séparation entre visiteurs, image protégée, et catalogue vide. Ces tests n'utilisent pas la base de production.

Les audios de production n'étaient pas disponibles dans le dossier Drive reçu : leur lecture et leurs liens réels ne sont donc pas vérifiés. Les portraits propres aux prédicateurs/paroisses ne disposent pas de stockage dédié : la couverture ou un visuel générique est utilisé. L'interface reconstruite est actuellement en français : le sélecteur d'interface FR/EN de l'ancienne version n'a pas encore été rétabli, même si la langue des audios reste filtrable. La mise en production et ses configurations doivent être validées dans votre environnement.
