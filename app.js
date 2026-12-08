/* Faithify front-end prototype. Catalogue, uploads, and moderation are local in-memory demos. */
const app = document.getElementById('app');
const markPath = 'faithify.png';
const apiBase = String(window.FAITHIFY_API_BASE || '').replace(/\/+$/, '');
let activeAudio = null;

function apiUrl(path) {
  return apiBase ? new URL(path, apiBase + '/').href : path;
}

const copy = {
  'Search sermons, speakers, churches…': 'Rechercher une prédication, un prédicateur, une paroisse…',
  'Library': 'Bibliothèque',
  'Churches': 'Paroisses',
  'Speakers': 'Prédicateurs',
  'Playlists': 'Listes',
  'Search': 'Rechercher',
  'Liked sermons': 'Titres aimés',
  'Listen later': 'Pour plus tard',
  'Church admin': 'Espace responsable',
  'Discover': 'Découvrir',
  'Sermons': 'Prédications',
  'About': 'À propos',
  'Friday · new sermons': 'Vendredi · nouveautés',
  'Sermons curated by topic, Bible passage, and church.': 'Des enseignements choisis par thème, passage biblique et paroisse.',
  'See all': 'Tout afficher',
  'WEEKLY FEATURE': 'SÉLECTION DE LA SEMAINE',
  'Listen now': 'Écouter maintenant',
  'Explore by topic': 'Explorez par thème',
  'Continue listening': 'Reprendre l’écoute',
  'Open library': 'Voir la bibliothèque',
  'Close library': 'Fermer la bibliothèque',
  'Recent': 'Récents',
  'NOW PLAYING': 'EN COURS D’ÉCOUTE',
  'ABOUT THE SPEAKER': 'À PROPOS DU PRÉDICATEUR',
  'Follow': 'Suivre',
  'Following': 'Abonné·e',
  'CREDITS': 'CRÉDITS',
  'Preacher': 'Prédicateur·rice',
  'Audio': 'Audio',
  'Church': 'Paroisse',
  'speaker': 'Prédicateur·rice',
  'sermons': 'prédications',
  'sermon': 'prédication',
  'Sermon library': 'Bibliothèque',
  'Results for': 'Résultats pour',
  'Ranked by relevance': 'Classées par pertinence',
  'Filters': 'Filtres',
  'All churches': 'Toutes les paroisses',
  'All speakers': 'Tous les prédicateurs',
  'All languages': 'Toutes les langues',
  'All topics': 'Tous les thèmes',
  'All Bible passages': 'Tous les passages bibliques',
  'Any date': 'Toutes les dates',
  'October 2026': 'Octobre 2026',
  'September 2026': 'Septembre 2026',
  'Last 30 days': '30 derniers jours',
  'Relevance': 'Pertinence',
  'No sermons match these filters.': 'Aucune prédication ne correspond à ces filtres.',
  'Clear filters': 'Effacer les filtres',
  'SERMON · PUBLISHED': 'PRÉDICATION · PUBLIÉE',
  'Listen': 'Écouter',
  'Pause': 'Pause',
  'Save': 'Enregistrer',
  'Remove from favorites': 'Retirer des favoris',
  'Add to favorites': 'Ajouter aux favoris',
  'Share': 'Partager',
  'Save collection': 'Enregistrer la collection',
  'Saved collection': 'Collection enregistrée',
  'Listen to this collection': 'Écouter cette collection',
  'Sermons in this theme': 'Prédications de ce thème',
  'FAITHIFY · COLLECTION': 'FAITHIFY · COLLECTION',
  'FAITHIFY · FAVORITES': 'FAITHIFY · FAVORIS',
  'Speaker': 'Prédicateur·rice',
  'Report': 'Signaler',
  'Continuous streaming · downloads are unavailable in this preview.': 'Écoute en continu · le téléchargement est exclu du MVP.',
  'More sermons from': 'Autres prédications de',
  'Overview': 'Vue d’ensemble',
  'Add audio': 'Ajouter un audio',
  'Moderation': 'Modération',
  'Public catalogue': 'Catalogue public',
  'Reports': 'Signalements',
  'Parish workspace': 'Espace paroisse',
  'Welcome back': 'Bonjour',
  'Manage your parish audio.': 'Gérez les audios de votre paroisse.',
  'Published sermons': 'Prédications publiées',
  'Drafts': 'Brouillons',
  'Unpublished': 'Dépubliés',
  'Plays this month': 'Écoutes ce mois-ci',
  'Recent publications': 'Prédications de votre paroisse',
  'All sermons': 'Toutes les prédications',
  'Published': 'Publié',
  'Draft': 'Brouillon',
  'New sermon': 'Nouvelle prédication',
  'Add a sermon': 'Ajouter une prédication',
  'Edit draft': 'Modifier le brouillon',
  'Upload an authorized audio file to your parish library.': 'Ajoutez un audio autorisé à la bibliothèque de votre paroisse.',
  'Title': 'Titre',
  'Date': 'Date',
  'Audio language': 'Langue de l’audio',
  'Topics': 'Thèmes',
  'Select at least one topic': 'Sélectionnez au moins un thème',
  'Propose a new topic': 'Proposer un nouveau thème',
  'Add topic': 'Ajouter',
  'Topic added to the shared list.': 'Thème ajouté à la liste commune.',
  'Enter a topic name first.': 'Saisissez d’abord un nom de thème.',
  'Bible passage': 'Passage biblique',
  'Short description': 'Description courte',
  'Choose a topic': 'Choisir un thème',
  'Select a file': 'Choisir un fichier',
  'Drop your audio here': 'Déposez votre fichier audio ici',
  'or choose a file': 'ou choisissez un fichier',
  'Audio file': 'Fichier audio',
  'Audio only · common formats (MP3, WAV, M4A, OGG).': 'Audio uniquement · formats courants (MP3, WAV, M4A, OGG).',
  'Selected file:': 'Fichier sélectionné :',
  'I confirm this audio is authorized for publication.': 'Je confirme que cet audio est autorisé à la publication.',
  'Save draft': 'Enregistrer le brouillon',
  'Publish sermon': 'Publier la prédication',
  'English': 'Anglais',
  'French': 'Français',
  'Administration': 'Administration',
  'Moderation and access': 'Modération et accès',
  'Review reported content and manage authorized parish accounts.': 'Gérez les contenus signalés et les responsables autorisés.',
  'Open reports': 'Signalements ouverts',
  'Pilot churches': 'Paroisses pilotes',
  'To review': 'À examiner',
  '2–5 planned': '2–5 prévues',
  'Review reports': 'Signalements à examiner',
  'All reports': 'Tous les signalements',
  'Review the content, then keep it online or unpublish it.': 'Vérifiez le contenu puis maintenez-le en ligne ou retirez sa publication.',
  'Review': 'Examiner',
  'Keep online': 'Maintenir en ligne',
  'Unpublish': 'Dépublier',
  'Republish': 'Republier',
  'View': 'Voir',
  'Resume': 'Reprendre',
  'Catalogue moderation': 'Modération du catalogue',
  'Parish leaders': 'Responsables de paroisse',
  'Invite a leader': 'Inviter un responsable',
  'Leader name': 'Nom du responsable',
  'Send invitation': 'Envoyer l’invitation',
  'Leader invited.': 'Responsable invité.',
  'Active': 'Actif',
  'Suspended': 'Suspendu',
  'Suspend': 'Suspendre',
  'Activate': 'Activer',
  'Manage': 'Gérer',
  'Sign in': 'Se connecter',
  'Access is reserved for authorized parish leaders.': 'Accès réservé aux responsables autorisés.',
  'Email address': 'Adresse e-mail',
  'Password': 'Mot de passe',
  'Sign in to continue': 'Connectez-vous pour continuer',
  'An invitation is required for access.': 'Une invitation est nécessaire pour accéder à cet espace.',
  'Quick demo access': 'Accès démo rapide',
  'Sign out': 'Déconnexion',
  'Signed out.': 'Déconnexion effectuée.',
  'Your church': 'Votre paroisse',
  'Filter by church': 'Filtrer par paroisse',
  'Filter by speaker': 'Filtrer par prédicateur',
  'Filter by date': 'Filtrer par date',
  'Filter by language': 'Filtrer par langue',
  'Filter by topic': 'Filtrer par thème',
  'Filter by passage': 'Filtrer par passage biblique',
  'Search in metadata': 'Rechercher dans les informations saisies',
  'Why are you reporting this sermon?': 'Pourquoi signalez-vous cette prédication ?',
  'Incorrect information': 'Informations inexactes',
  'Rights or permission concern': 'Question de droits ou d’autorisation',
  'Other': 'Autre',
  'Optional details': 'Précision facultative',
  'Send report': 'Envoyer le signalement',
  'Cancel': 'Annuler',
  'Close': 'Fermer',
  'The team will review this report.': 'L’équipe de modération examinera ce signalement.',
  'Playback is simulated until an audio file is connected.': 'La lecture est simulée jusqu’à la connexion d’un fichier audio.',
  'Audio could not be played in this browser.': 'La lecture audio n’a pas pu démarrer dans ce navigateur.',
  'Choose interface language': 'Choisir la langue de l’interface',
  'Interface language': 'Langue de l’interface',
  'Help': 'Aide',
  'Church pilot · Yaoundé': 'Paroisses pilotes · Yaoundé',
  'Publication is limited to your parish.': 'La publication est limitée à votre paroisse.',
  'Report sent.': 'Signalement envoyé.',
  'Report closed. Content kept online.': 'Signalement clos. Contenu maintenu en ligne.',
  'Draft saved.': 'Brouillon enregistré.',
  'Sermon published in this preview.': 'Prédication publiée dans cet aperçu.',
  'Sermon published.': 'Prédication publiée.',
  'Enter a title, date, language, at least one topic, audio file, and authorization confirmation.': 'Renseignez le titre, la date, la langue, au moins un thème, le fichier audio et la confirmation d’autorisation.',
  'The Faithify catalogue is getting ready.': 'Le catalogue Faithify se prépare.',
  'Published sermons with their authorizations will appear here.': 'Les prédications publiées avec leurs autorisations apparaîtront ici.',
  'local storage': 'stockage local',
  'Topic proposals': 'Propositions de thèmes',
  'No proposals to review.': 'Aucune proposition à examiner.',
  'Accept': 'Accepter',
  'Decline': 'Refuser',
  'Proposal sent to moderation.': 'Proposition envoyée à la modération.',
  'Google Drive audio link (optional if uploading a file)': 'Lien audio Google Drive (facultatif si fichier importé)',
  'Share the Drive file as "Anyone with the link" so Faithify can stream it.': 'Partagez le fichier Drive avec « Tous les utilisateurs disposant du lien » pour permettre la lecture.',
  'Database backup (.sqlite)': 'Sauvegarde de la base (.sqlite)',
  'Download faithify.sqlite': 'Télécharger faithify.sqlite',
  'Upload this file as a new version in Google Drive to keep the same startup link on Render.': 'Importez ce fichier comme nouvelle version sur Google Drive pour conserver le même lien au démarrage sur Render.',
  'This item was unpublished in the preview.': 'Ce contenu a été dépublié dans cet aperçu.',
  'This item was republished in the preview.': 'Ce contenu a été republié dans cet aperçu.',
  'Demo sign-in only · authentication is not connected.': 'Connexion de démonstration · l’authentification n’est pas connectée.',
  'This account is suspended.': 'Ce compte responsable est suspendu.',
  'Search results': 'Résultats de recherche',
  'About Faithify': 'À propos de Faithify',
  'Independent pilot · Yaoundé': 'Projet pilote indépendant · Yaoundé',
  'Only authorized, published sermons appear in the public catalogue.': 'Seules les prédications autorisées et publiées apparaissent dans le catalogue public.',
  'No account is required to listen.': 'Aucun compte n’est nécessaire pour écouter.',
  'Faithify has its own identity and logo; it does not constitute an official RCCG endorsement.': 'Faithify dispose de son propre nom et de son propre logo ; cela ne constitue pas une approbation officielle de RCCG.',
  'Interface language (FR / EN) is independent from the language spoken in each audio.': 'La langue de l’interface (FR / EN) est indépendante de la langue parlée dans chaque audio.',
  'Sermons at reach, organized by parish and theme.': 'Vos prédications, mises à portée.',
  'A simple workspace to publish your parish’s authorized audio files.': 'Un espace simple pour publier les audios autorisés de votre paroisse.',
  'No pending reports.': 'Aucun signalement en attente.',
  'No sermons in your parish yet.': 'Aucune prédication enregistrée pour votre paroisse.',
  'Link copied.': 'Lien copié.',
  'Untitled sermon': 'Prédication sans titre',
  'Unspecified speaker': 'Prédicateur non précisé',
  'Unspecified Bible passage': 'Référence à préciser',
  'General Administrator': 'Administrateur général',
  'Parish Leader · authorized access': 'Responsable · accès autorisé',
  'Status': 'Statut',
  '30 days': '30 jours',
  'local preview': 'aperçu local',
  'Reason': 'Motif',
  'Details': 'Précisions',
  'Authorization': 'Autorisation',
  'Confirmed': 'Confirmée',
  'To confirm': 'À confirmer',
  'Report details': 'Détails du signalement',
  'Back': 'Retour',
  'Forward': 'Avancer',
  'Home': 'Accueil',
  'Seek position': 'Position de lecture',
  'Volume': 'Volume'
};

function t(value) {
  if (state.lang === 'en') return value;
  return copy[value] || value;
}

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .trim();
}

const catalogue = [
  {
    id: 's1', title: 'La paix au milieu de la tempête', speaker: 'Pasteure Grâce T.',
    church: 'RCCG Grâce Yaoundé', date: '12 oct. 2026', dateValue: '2026-10-12',
    language: 'Français', minutes: 32, topic: 'Espérance', topics: ['Espérance', 'Prière'],
    passage: 'Romains 12:9–18',
    description: 'Un enseignement sur la paix intérieure et la persévérance dans les moments difficiles.',
    cover: 'hope', featured: true, published: true, authorized: true, status: 'published',
    uploadedBy: 'grace@rccg-yaounde.org',
    createdAt: '2026-10-12', publishedAt: '2026-10-12'
  },
  {
    id: 's2', title: 'Marcher dans l’amour', speaker: 'Pasteure Grâce T.',
    church: 'RCCG Grâce Yaoundé', date: '8 oct. 2026', dateValue: '2026-10-08',
    language: 'Français', minutes: 28, topic: 'Amour', topics: ['Amour'],
    passage: 'Romains 12:9–18',
    description: 'L’amour sincère, la patience et la manière de vivre sa foi au quotidien.',
    cover: 'grace', published: true, authorized: true, status: 'published',
    uploadedBy: 'grace@rccg-yaounde.org',
    createdAt: '2026-10-08', publishedAt: '2026-10-08'
  },
  {
    id: 's3', title: 'Aimer comme le Christ', speaker: 'Pasteur Samuel N.',
    church: 'RCCG Montée Jouvence', date: '3 oct. 2026', dateValue: '2026-10-03',
    language: 'Français', minutes: 34, topic: 'Amour', topics: ['Amour', 'Foi'],
    passage: 'Jean 13:34–35',
    description: 'Un parcours biblique pour aimer son prochain avec constance.',
    cover: 'love', published: true, authorized: true, status: 'published',
    uploadedBy: 'samuel@rccg-jouvence.org',
    createdAt: '2026-10-03', publishedAt: '2026-10-03'
  },
  {
    id: 's4', title: 'La foi au quotidien', speaker: 'Pasteur Samuel N.',
    church: 'RCCG Montée Jouvence', date: '28 sept. 2026', dateValue: '2026-09-28',
    language: 'English', minutes: 29, topic: 'Foi', topics: ['Foi'],
    passage: 'Hébreux 11:1–6',
    description: 'Practical ways to put faith into practice every day.',
    cover: 'faith', published: true, authorized: true, status: 'published',
    uploadedBy: 'samuel@rccg-jouvence.org',
    createdAt: '2026-09-28', publishedAt: '2026-09-28'
  },
  {
    id: 's5', title: 'Psaume 23 : une confiance renouvelée', speaker: 'Pasteure Grâce T.',
    church: 'RCCG Grâce Yaoundé', date: '21 sept. 2026', dateValue: '2026-09-21',
    language: 'Français', minutes: 31, topic: 'Prière', topics: ['Prière', 'Espérance'],
    passage: 'Psaume 23',
    description: 'Une méditation guidée autour du Psaume 23.',
    cover: 'psalm', published: true, authorized: true, status: 'published',
    uploadedBy: 'grace@rccg-yaounde.org',
    createdAt: '2026-09-21', publishedAt: '2026-09-21'
  },
  {
    id: 's6', title: 'Bâtir la famille', speaker: 'Pasteur Daniel M.',
    church: 'RCCG Centre-ville', date: '15 sept. 2026', dateValue: '2026-09-15',
    language: 'Français', minutes: 26, topic: 'Famille', topics: ['Famille', 'Amour'],
    passage: 'Josué 24:15',
    description: 'Des repères bibliques pour faire grandir la vie de famille.',
    cover: 'family', published: true, authorized: true, status: 'published',
    uploadedBy: 'daniel@rccg-centre.org',
    createdAt: '2026-09-15', publishedAt: '2026-09-15'
  },
  {
    id: 's7', title: 'Une espérance renouvelée', speaker: 'Pasteur Daniel M.',
    church: 'RCCG Centre-ville', date: '10 sept. 2026', dateValue: '2026-09-10',
    language: 'Français', minutes: 30, topic: 'Espérance', topics: ['Espérance'],
    passage: 'Romains 15:13',
    description: 'Retrouver courage et espérance dans la promesse de Dieu.',
    cover: 'hope', published: true, authorized: true, status: 'published',
    uploadedBy: 'daniel@rccg-centre.org',
    createdAt: '2026-09-10', publishedAt: '2026-09-10'
  }
];

const state = {
  apiMode: false,
  apiUser: null,
  publicSermons: [],
  topicProposals: [],
  page: 'discover',
  lang: 'fr',
  query: '',
  libraryQuery: '',
  libraryTab: 'Playlists',
  currentId: 's1',
  playing: false,
  elapsed: 14,
  volume: 0.72,
  libraryOpen: false,
  filters: { church: '', speaker: '', language: '', topic: '', passage: '', date: '' },
  favorites: new Set(['s1']),
  reports: [{ sermonId: 's3', reason: 'Informations inexactes', details: 'Référence biblique à vérifier avec la paroisse.', open: true }],
  topics: ['Amour', 'Foi', 'Prière', 'Espérance', 'Famille'],
  leaders: [
    { id: 'l1', name: 'Pasteure Grâce T.', email: 'grace@rccg-yaounde.org', church: 'RCCG Grâce Yaoundé', active: true },
    { id: 'l2', name: 'Pasteur Samuel N.', email: 'samuel@rccg-jouvence.org', church: 'RCCG Montée Jouvence', active: true },
    { id: 'l3', name: 'Pasteur Daniel M.', email: 'daniel@rccg-centre.org', church: 'RCCG Centre-ville', active: true }
  ],
  userSermons: [
    {
      id: 'draft-1', title: 'La persévérance dans l’épreuve', speaker: 'Pasteure Grâce T.',
      church: 'RCCG Grâce Yaoundé', date: '14 oct. 2026', dateValue: '2026-10-14',
      language: 'Français', minutes: 24, topic: 'Espérance', topics: ['Espérance'],
      passage: 'Jacques 1:2–4',
      description: 'Brouillon en attente de validation du fichier source.',
      cover: 'hope', published: false, authorized: false, status: 'draft',
      uploadedBy: 'grace@rccg-yaounde.org',
      createdAt: '2026-10-14', publishedAt: ''
    }
  ],
  audioFiles: new Map(),
  pendingAudio: null,
  selectedTopics: ['Amour'],
  editingDraftId: null,
  role: 'publisher',
  modal: null,
  toast: '',
  toastTimer: null,
  account: null,
  collection: null,
  favoriteCollections: new Set(),
  followedSpeakers: new Set()
};

const el = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined && content !== null) {
    if (content instanceof Node) node.append(content);
    else if (Array.isArray(content)) content.forEach(child => child && node.append(child instanceof Node ? child : document.createTextNode(String(child))));
    else node.textContent = String(content);
  }
  return node;
};

const iconPaths = {
  home: ['M3 10.5 12 3l9 7.5M5.5 9.5V20h13V9.5M9.5 20v-6h5v6'],
  search: ['M20 20l-4.2-4.2', 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z'],
  library: ['M4 5.5h11.5A2.5 2.5 0 0 1 18 8v11H6.5A2.5 2.5 0 0 1 4 16.5v-11Z', 'M8 8v8', 'M21 7v12'],
  upload: ['M12 16V4', 'm7 9 5-5 5 5', 'M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5'],
  heart: ['M20.8 8.8c0 5.1-8.8 10-8.8 10s-8.8-4.9-8.8-10a4.7 4.7 0 0 1 8.8-2.1 4.7 4.7 0 0 1 8.8 2.1Z'],
  bookmark: ['M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z'],
  music: ['M9 18V5l12-2v13', 'M9 18a3 2.2 0 1 1-6 0 3 2.2 0 0 1 6 0Z', 'M21 16a3 2.2 0 1 1-6 0 3 2.2 0 0 1 6 0Z'],
  play: ['M8 5.5v13l10-6.5-10-6.5Z'],
  pause: ['M8 5v14', 'M16 5v14'],
  shuffle: ['m18 14 3 3-3 3', 'M3 7h2.5c5.5 0 7.5 10 13 10H21', 'm18 4 3 3-3 3', 'M3 17h2.5c2.5 0 4-2.4 5.5-5', 'M14 7h4.5H21'],
  previous: ['M6 5v14', 'M19 5 8 12l11 7V5Z'],
  next: ['M18 5v14', 'M5 5l11 7-11 7V5Z'],
  share: ['M12 16V4', 'm7 9 5-5 5 5', 'M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6'],
  more: ['M5 12h.01M12 12h.01M19 12h.01'],
  list: ['M8 6h13M8 12h13M8 18h13', 'M3.5 6h.01M3.5 12h.01M3.5 18h.01'],
  plus: ['M12 5v14', 'M5 12h14'],
  left: ['m15 18-6-6 6-6'],
  right: ['m9 18 6-6-6-6'],
  rewind: ['M11 19 2 12l9-7v14Z', 'M22 19l-9-7 9-7v14Z'],
  forward: ['m13 5 9 7-9 7V5Z', 'm2 5 9 7-9 7V5Z'],
  volume: ['M11 5 6 9H3v6h3l5 4V5Z', 'M15 9a5 5 0 0 1 0 6', 'M18 6a9 9 0 0 1 0 12'],
  bell: ['M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9', 'M10 21h4'],
  user: ['M20 21a8 8 0 0 0-16 0', 'M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'],
  flag: ['M5 21V4', 'M5 4h11l-2 4 2 4H5'],
  info: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M12 16v-4', 'M12 8h.01'],
  close: ['M18 6 6 18', 'M6 6l12 12'],
  chevrons: ['m8 7 5 5-5 5', 'm15 7 5 5-5 5']
};

const iconGlyphs = {
  '▶': 'play', 'Ⅱ': 'pause', '♡': 'heart', '♥': 'heart', '⌂': 'home',
  '⌕': 'search', '▣': 'library', '▤': 'library', '♫': 'music',
  '↗': 'share', '⤴': 'share', '⇄': 'shuffle', '◀|': 'previous', '|▶': 'next',
  '↶': 'rewind', '↷': 'forward', '•••': 'more', '≡': 'list',
  '+': 'plus', '‹': 'left', '›': 'right', '〈': 'left', '◖))': 'volume',
  '♧': 'user', '♙': 'user', '⚑': 'flag', 'ⓘ': 'info', '×': 'close'
};

function iconNode(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'ui-icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const paths = iconPaths[name] || [];
  paths.forEach((d, index) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    if (name === 'play' && index === 0) {
      path.setAttribute('fill', 'currentColor');
      path.setAttribute('stroke', 'none');
    } else if ((name === 'previous' && index === 1) || (name === 'next' && index === 1) || name === 'rewind' || name === 'forward') {
      path.setAttribute('fill', 'currentColor');
    }
    svg.append(path);
  });
  return svg;
}

function actionButton(label, action, className, data) {
  const node = el('button', className || 'button button--ghost');
  const glyph = Object.keys(iconGlyphs).sort((a, b) => b.length - a.length).find(key => String(label).startsWith(key));
  if (glyph) {
    node.append(iconNode(iconGlyphs[glyph]));
    const remainder = String(label).slice(glyph.length).replace(/^[\s]+/, '');
    if (remainder) node.append(document.createTextNode(remainder));
  } else if (label) node.textContent = label;
  node.type = 'button';
  node.dataset.action = action;
  if (data) Object.keys(data).forEach(key => { node.dataset[key] = data[key]; });
  return node;
}

function artwork(item, extraClass) {
  const art = el('div', 'art art--' + (item.cover || 'hope') + (extraClass ? ' ' + extraClass : ''));
  art.setAttribute('aria-hidden', 'true');
  art.append(el('span', 'art__brand', 'FAITHIFY'));
  art.append(el('span', 'art__note', '♫'));
  art.append(el('span', 'art__glow'));
  const wave = el('span', 'wave');
  [16, 26, 42, 28, 54, 35, 47, 22, 39, 30].forEach((height, index) => {
    const bar = el('i', index % 3 === 0 ? 'wave__bar wave__bar--bright' : 'wave__bar');
    bar.style.height = height + '%';
    wave.append(bar);
  });
  art.append(wave);
  return art;
}

function durationLabel(item) { return item.durationLabel || (item.minutes || 0) + ' min'; }
function allSermons() {
  if (!state.apiMode) return catalogue.concat(state.userSermons);
  return [...new Map(state.publicSermons.concat(state.userSermons).map(item => [item.id, item])).values()];
}
function visibleSermons() { return allSermons().filter(item => item.published && item.authorized && item.status === 'published'); }
function byId(id) { return allSermons().find(item => item.id === id) || (state.apiMode ? { id, title: '', church: '', speaker: '', topics: [], status: 'draft', minutes: 0 } : catalogue[0]); }
function currentSermon() { return byId(state.currentId); }
function sermonTopics(item) {
  if (Array.isArray(item.topics) && item.topics.length) return item.topics;
  return item.topic ? [item.topic] : [];
}
function currentLeader() {
  if (state.apiUser) return { id: state.apiUser.id, name: state.apiUser.name, email: state.apiUser.email, church: state.apiUser.church || '', churchId: state.apiUser.churchId, active: state.apiUser.active };
  if (state.account) {
    const matched = state.leaders.find(l => l.email.toLowerCase() === state.account.toLowerCase());
    if (matched) return matched;
  }
  return state.leaders[0];
}
function currentLeaderChurch() {
  return currentLeader().church;
}

function setPlaying(id) {
  if (id && state.currentId !== id) {
    state.currentId = id;
    state.elapsed = 0;
  }
  const audioUrl = state.audioFiles.get(state.currentId) || (state.apiMode && currentSermon().audioUrl);
  if (audioUrl) {
    if (!activeAudio || activeAudio.src !== new URL(audioUrl, location.href).href) {
      if (activeAudio) activeAudio.pause();
      activeAudio = new Audio();
      activeAudio.crossOrigin = 'use-credentials';
      activeAudio.src = apiUrl(audioUrl);
      activeAudio.volume = state.volume;
      activeAudio.addEventListener('timeupdate', () => {
        state.elapsed = Math.floor(activeAudio.currentTime);
        updatePlaybackDisplay();
      });
      activeAudio.addEventListener('ended', () => {
        state.playing = false;
        state.elapsed = 0;
        render();
      });
    }
    activeAudio.volume = state.volume;
    if (state.playing) {
      activeAudio.pause();
      state.playing = false;
    } else {
      activeAudio.currentTime = state.elapsed;
      activeAudio.play().then(() => {
        state.playing = true;
        render();
      }).catch(() => {
        state.playing = false;
        notify(t('Audio could not be played in this browser.'));
      });
    }
    render();
    return;
  }
  if (activeAudio) {
    activeAudio.pause();
  }
  state.playing = !state.playing;
  state.elapsed = state.elapsed || 14;
  render();
}

function toggleFavorite(id) {
  if (state.favorites.has(id)) state.favorites.delete(id);
  else state.favorites.add(id);
  render();
}

function notify(message) {
  state.toast = message;
  clearTimeout(state.toastTimer);
  render();
  state.toastTimer = setTimeout(() => { state.toast = ''; render(); }, 2800);
}

function brand(compact, extraClass) {
  const a = el('a', 'brand' + (compact ? ' brand--compact' : '') + (extraClass ? ' ' + extraClass : ''));
  a.href = '#discover';
  a.dataset.action = 'page';
  a.dataset.page = 'discover';
  a.setAttribute('aria-label', 'Faithify');
  const image = el('img', 'brand__mark');
  image.src = markPath;
  image.alt = compact ? 'Faithify' : '';
  image.width = compact ? 34 : 38;
  image.height = compact ? 34 : 38;
  a.append(image);
  if (!compact) a.append(el('span', 'brand__word', 'faithify'));
  return a;
}

function trackRow(item, options) {
  const row = el('article', 'track-row');
  if (item.id === state.currentId) row.classList.add('is-current');
  const cover = artwork(item, 'art--thumb');
  cover.tabIndex = 0;
  cover.dataset.action = 'sermon';
  cover.dataset.id = item.id;
  row.append(cover);

  const info = el('button', 'track-row__info');
  info.type = 'button';
  info.dataset.action = 'sermon';
  info.dataset.id = item.id;
  info.append(el('strong', '', item.title));
  const subParts = [item.speaker || t('Unspecified speaker'), item.church];
  if (item.passage && item.passage !== 'Référence à préciser') subParts.push(item.passage);
  info.append(el('span', '', subParts.join(' · ')));
  row.append(info);

  row.append(el('span', 'track-row__language', item.language === 'English' ? 'EN' : 'FR'));
  row.append(el('span', 'track-row__duration', durationLabel(item)));

  const favorite = actionButton(state.favorites.has(item.id) ? '♥' : '♡', 'favorite', 'icon-button' + (state.favorites.has(item.id) ? ' is-active' : ''), { id: item.id });
  favorite.setAttribute('aria-label', t(state.favorites.has(item.id) ? 'Remove from favorites' : 'Add to favorites'));
  row.append(favorite);

  const playBtn = actionButton(state.playing && state.currentId === item.id ? 'Ⅱ' : '▶', 'play', 'play-small', { id: item.id });
  playBtn.setAttribute('aria-label', t(state.playing && state.currentId === item.id ? 'Pause' : 'Listen'));
  row.append(playBtn);

  if (options && options.status) {
    const statusMap = {
      published: ['status--published', t('Published')],
      draft: ['status--draft', t('Draft')],
      unpublished: ['status--unpublished', t('Unpublished')]
    };
    const [cls, label] = statusMap[item.status || (item.published ? 'published' : 'draft')] || statusMap.draft;
    row.append(el('span', 'status ' + cls, label));
  }
  return row;
}

function sectionHeader(title, action, page) {
  const header = el('div', 'section-heading');
  header.append(el('h2', '', title));
  if (action) header.append(actionButton(action, 'page', 'text-button', { page: page || 'library' }));
  return header;
}

function topicCard(title, topic, cover, description) {
  const card = actionButton('', 'topic', 'topic-card topic-card--' + cover, { topic, title, cover, description });
  card.append(artwork({ cover }));
  const copyNode = el('span', 'topic-card__copy');
  copyNode.append(el('strong', '', title));
  copyNode.append(el('small', '', description));
  card.append(copyNode);
  return card;
}

function renderHeader() {
  const header = el('header', 'topbar');
  const controls = el('div', 'topbar__window');
  controls.append(brand(true, 'topbar__brand-mobile'));
  controls.append(el('span', 'window-dots', '•••'));
  const backBtn = actionButton('‹', 'back', 'window-arrow');
  backBtn.setAttribute('aria-label', t('Back'));
  controls.append(backBtn);
  const fwdBtn = actionButton('›', 'forward', 'window-arrow');
  fwdBtn.setAttribute('aria-label', t('Forward'));
  controls.append(fwdBtn);
  const homeBtn = actionButton('⌂', 'page', 'home-button', { page: 'discover' });
  homeBtn.setAttribute('aria-label', t('Home'));
  controls.append(homeBtn);
  header.append(controls);

  const search = el('form', 'global-search');
  search.id = 'global-search';
  search.setAttribute('role', 'search');
  const searchIcon = el('span', 'global-search__icon');
  searchIcon.append(iconNode('search'));
  search.append(searchIcon);
  const input = el('input', 'global-search__input');
  input.type = 'search';
  input.name = 'query';
  input.placeholder = t('Search sermons, speakers, churches…');
  input.value = state.query;
  input.setAttribute('aria-label', t('Search sermons, speakers, churches…'));
  search.append(input);
  search.append(el('span', 'global-search__divider'));
  const browseBtn = actionButton('▤', 'page', 'icon-button global-search__browse-btn', { page: 'search' });
  browseBtn.title = t('Filters');
  browseBtn.setAttribute('aria-label', t('Filters'));
  search.append(browseBtn);
  header.append(search);

  const actions = el('div', 'topbar__actions');
  const helpBtn = actionButton('ⓘ', 'help', 'icon-button');
  helpBtn.title = t('About Faithify');
  helpBtn.setAttribute('aria-label', t('About Faithify'));
  actions.append(helpBtn);

  const language = actionButton(state.lang.toUpperCase(), 'language', 'language-button');
  language.title = t('Interface language');
  language.setAttribute('aria-label', t('Choose interface language'));
  actions.append(language);

  const avatar = actionButton(state.account ? state.account.slice(0, 1).toUpperCase() : 'G', 'account', 'avatar');
  avatar.title = state.account ? state.account : t('Church admin');
  avatar.setAttribute('aria-label', t('Church admin'));
  actions.append(avatar);
  header.append(actions);
  return header;
}

function renderRail() {
  const rail = el('nav', 'icon-rail', null);
  rail.setAttribute('aria-label', t('Discover'));
  rail.append(brand(true));
  const libraryToggle = actionButton('▤', 'toggle-library', 'rail-button rail-button--library');
  libraryToggle.title = t('Open library');
  libraryToggle.setAttribute('aria-label', t('Open library'));
  libraryToggle.setAttribute('aria-expanded', String(state.libraryOpen));
  rail.append(libraryToggle);

  const home = actionButton('⌂', 'page', 'rail-button' + (state.page === 'discover' ? ' is-current' : ''), { page: 'discover' });
  home.title = t('Discover');
  rail.append(home);

  const search = actionButton('⌕', 'page', 'rail-button' + (state.page === 'search' ? ' is-current' : ''), { page: 'search' });
  search.title = t('Search');
  rail.append(search);

  const fav = actionButton('♥', 'page', 'rail-button rail-button--favorite' + (state.page === 'favorites' ? ' is-current' : ''), { page: 'favorites' });
  fav.title = t('Liked sermons');
  rail.append(fav);

  const lib = actionButton('▣', 'page', 'rail-button' + (state.page === 'library' ? ' is-current' : ''), { page: 'library' });
  lib.title = t('Library');
  rail.append(lib);

  const about = actionButton('ⓘ', 'page', 'rail-button' + (state.page === 'about' ? ' is-current' : ''), { page: 'about' });
  about.title = t('About');
  rail.append(about);
  return rail;
}

function buildLibraryItems() {
  const sermons = visibleSermons();
  const q = normalizeText(state.libraryQuery);
  let items = [];

  if (state.libraryTab === 'Speakers') {
    const speakerMap = new Map();
    sermons.forEach(item => {
      if (!speakerMap.has(item.speaker)) speakerMap.set(item.speaker, { count: 0, church: item.church });
      speakerMap.get(item.speaker).count += 1;
    });
    items = [...speakerMap.entries()].map(([speaker, meta]) => ({
      title: speaker,
      sub: meta.church + ' · ' + meta.count + ' ' + t(meta.count > 1 ? 'sermons' : 'sermon'),
      cover: 'grace',
      action: 'filter-speaker',
      value: speaker,
      initial: speaker.replace(/^Pasteure?\s+/i, '').slice(0, 1).toUpperCase()
    }));
  } else if (state.libraryTab === 'Churches') {
    const churchMap = new Map();
    sermons.forEach(item => {
      churchMap.set(item.church, (churchMap.get(item.church) || 0) + 1);
    });
    items = [...churchMap.entries()].map(([church, count]) => ({
      title: church,
      sub: 'Yaoundé · ' + count + ' ' + t(count > 1 ? 'sermons' : 'sermon'),
      cover: 'psalm',
      action: 'filter-church',
      value: church
    }));
  } else {
    items = [
      { title: t('Liked sermons'), sub: t('Playlists') + ' · ' + state.favorites.size + ' ' + t('sermons'), cover: 'love', action: 'page', page: 'favorites' },
      { title: t('Listen later'), sub: t('Playlists') + ' · ' + sermons.length + ' ' + t('sermons'), cover: 'faith', action: 'page', page: 'library' },
      { title: 'Pasteure Grâce T.', sub: t('speaker') + ' · RCCG Grâce Yaoundé', cover: 'grace', action: 'filter-speaker', value: 'Pasteure Grâce T.', initial: 'G' },
      { title: 'RCCG Grâce Yaoundé', sub: t('Church') + ' · Yaoundé', cover: 'psalm', action: 'filter-church', value: 'RCCG Grâce Yaoundé' }
    ];
    state.favoriteCollections.forEach(topic => {
      const count = sermons.filter(item => sermonTopics(item).includes(topic)).length;
      items.push({
        title: topic,
        sub: t('Saved collection') + ' · ' + count + ' ' + t('sermons'),
        cover: 'hope',
        action: 'topic',
        value: topic
      });
    });
  }

  if (q) {
    items = items.filter(item => normalizeText(item.title + ' ' + item.sub).includes(q));
  }
  return items;
}

function populateLibraryList(listNode) {
  listNode.replaceChildren();
  const items = buildLibraryItems();
  if (!items.length) {
    listNode.append(el('p', 'empty-note', t('No sermons match these filters.')));
    return;
  }
  items.forEach(item => {
    const link = el('button', 'library-item');
    link.type = 'button';
    link.dataset.action = item.action;
    if (item.page) link.dataset.page = item.page;
    if (item.value && item.action === 'filter-speaker') link.dataset.speaker = item.value;
    if (item.value && item.action === 'filter-church') link.dataset.church = item.value;
    if (item.value && item.action === 'topic') {
      link.dataset.topic = item.value;
      link.dataset.title = item.value;
      link.dataset.cover = 'hope';
    }
    const thumb = el('span', 'library-item__art library-item__art--' + item.cover);
    if (item.cover === 'love') thumb.append(iconNode('heart'));
    else if (item.cover === 'faith') thumb.append(iconNode('bookmark'));
    else if (item.initial) thumb.append(el('span', 'library-item__initial', item.initial));
    else thumb.append(iconNode('music'));
    link.append(thumb);
    const text = el('span', 'library-item__copy');
    text.append(el('strong', '', item.title));
    text.append(el('small', '', item.sub));
    link.append(text);
    link.append(el('span', 'library-item__chevron', '›'));
    listNode.append(link);
  });
}

function renderLibrary() {
  const panel = el('aside', 'library-panel' + (state.libraryQuery ? ' has-query' : ''));
  const title = el('div', 'library-panel__heading');
  title.append(el('h2', '', t('Library')));
  const controls = el('div', 'library-panel__controls');
  const addBtn = actionButton('+', 'page', 'icon-button', { page: state.account ? 'upload' : 'login' });
  addBtn.title = t('Add audio');
  controls.append(addBtn);
  const collapse = actionButton('‹', 'toggle-library', 'icon-button library-collapse');
  collapse.title = t('Close library');
  collapse.setAttribute('aria-label', t('Close library'));
  collapse.setAttribute('aria-expanded', String(state.libraryOpen));
  controls.append(collapse);
  title.append(controls);
  panel.append(title);

  const tabs = el('div', 'library-tabs');
  ['Playlists', 'Speakers', 'Churches'].forEach(name => {
    tabs.append(actionButton(t(name), 'library-tab', 'library-tab' + (state.libraryTab === name ? ' is-selected' : ''), { tab: name }));
  });
  panel.append(tabs);

  const tools = el('div', 'library-tools');
  const searchWrap = el('label', 'library-search-control');
  searchWrap.append(iconNode('search'));
  const librarySearch = el('input', 'library-tools__search');
  librarySearch.type = 'search';
  librarySearch.placeholder = t('Search');
  librarySearch.value = state.libraryQuery;
  librarySearch.setAttribute('aria-label', t('Search'));
  searchWrap.append(librarySearch);
  tools.append(searchWrap);
  const sort = actionButton(t('Recent'), 'sort', 'library-sort');
  sort.append(iconNode('list'));
  tools.append(sort);
  panel.append(tools);

  const list = el('div', 'library-list');
  populateLibraryList(list);
  panel.append(list);

  panel.append(el('div', 'library-panel__spacer'));
  const access = actionButton(t(state.account ? 'Parish workspace' : 'Church admin'), 'account', 'library-access');
  access.prepend(iconNode('upload'));
  panel.append(access);
  return panel;
}

function renderNowPlaying() {
  const item = currentSermon();
  const pane = el('aside', 'now-pane');
  const heading = el('div', 'now-pane__heading');
  heading.append(el('span', '', t('NOW PLAYING')));
  const reportQuick = actionButton('⚑', 'report', 'icon-button', { id: item.id });
  reportQuick.title = t('Report');
  reportQuick.setAttribute('aria-label', t('Report'));
  heading.append(reportQuick);
  pane.append(heading);

  const art = artwork(item, 'now-pane__art');
  art.append(el('span', 'now-pane__series', item.topic.toUpperCase()));
  pane.append(art);

  const title = el('div', 'now-pane__title');
  title.append(el('h2', '', item.title));
  title.append(el('p', '', (item.speaker || t('Unspecified speaker')) + ' · ' + item.church));
  pane.append(title);

  const about = el('section', 'speaker-card');
  const portrait = el('div', 'speaker-card__visual');
  portrait.append(el('span', 'speaker-card__portrait-mark', (item.speaker || 'F').slice(0, 1).toUpperCase()));
  about.append(portrait);
  const aboutContent = el('div', 'speaker-card__content');
  const aboutTop = el('div', 'speaker-card__top');
  aboutTop.append(el('div', 'eyebrow', t('ABOUT THE SPEAKER')));
  const following = state.followedSpeakers.has(item.speaker);
  aboutTop.append(actionButton(t(following ? 'Following' : 'Follow'), 'follow-speaker', 'follow-button' + (following ? ' is-following' : ''), { speaker: item.speaker }));
  aboutContent.append(aboutTop);
  const profile = el('div', 'speaker-card__profile');
  profile.append(el('span', 'speaker-avatar', (item.speaker || 'F').slice(0, 1).toUpperCase()));
  const copyNode = el('span', 'speaker-card__copy');
  copyNode.append(el('strong', '', item.speaker || t('Unspecified speaker')));
  copyNode.append(el('small', '', item.church));
  profile.append(copyNode);
  profile.append(el('span', 'verified-badge', '✓'));
  aboutContent.append(profile);
  aboutContent.append(el('p', 'speaker-card__bio', item.description || item.church));
  about.append(aboutContent);
  pane.append(about);

  const credits = el('section', 'credits-card');
  const creditsHeading = el('div', 'credits-card__heading');
  creditsHeading.append(el('h3', '', t('CREDITS')));
  creditsHeading.append(actionButton(t('See all'), 'page', 'text-button', { page: 'sermon' }));
  credits.append(creditsHeading);
  [
    [item.speaker || t('Unspecified speaker'), t('Preacher')],
    [item.church, t('Church')],
    [item.passage || t('Unspecified Bible passage'), t('Bible passage')],
    [item.language, t('Audio language')]
  ].forEach(([name, role]) => {
    const row = el('div', 'credits-row');
    row.append(el('strong', '', name), el('small', '', role));
    credits.append(row);
  });
  pane.append(credits);
  return pane;
}

function renderPlayer() {
  const item = currentSermon();
  const bar = el('footer', 'player-bar');
  const current = el('div', 'player-track');
  const art = artwork(item, 'player-track__art');
  art.dataset.action = 'sermon';
  art.dataset.id = item.id;
  art.style.cursor = 'pointer';
  current.append(art);

  const title = el('div', 'player-track__copy');
  title.append(el('strong', '', item.title));
  title.append(el('small', '', (item.speaker || t('Unspecified speaker')) + ' · ' + item.church));
  current.append(title);
  current.append(actionButton(state.favorites.has(item.id) ? '♥' : '♡', 'favorite', 'icon-button player-track__favorite' + (state.favorites.has(item.id) ? ' is-active' : ''), { id: item.id }));
  bar.append(current);

  const center = el('div', 'player-main');
  const controls = el('div', 'player-main__controls');
  controls.append(actionButton('⇄', 'shuffle', 'icon-button'));
  controls.append(actionButton('◀|', 'back-15', 'icon-button'));
  const playMain = actionButton(state.playing ? 'Ⅱ' : '▶', 'play', 'play-main player-main__play', { id: item.id });
  playMain.setAttribute('aria-label', t(state.playing ? 'Pause' : 'Listen'));
  controls.append(playMain);
  controls.append(actionButton('|▶', 'forward-15', 'icon-button'));
  const shareBtn = actionButton('⤴', 'share', 'icon-button');
  shareBtn.setAttribute('aria-label', t('Share'));
  controls.append(shareBtn);
  center.append(controls);

  const progress = el('div', 'player-progress');
  progress.append(el('span', 'player-time elapsed-time', timeLabel(state.elapsed)));
  const range = el('input', 'progress-range');
  range.type = 'range';
  range.min = '0';
  range.max = String(item.minutes * 60);
  range.value = String(Math.min(state.elapsed, item.minutes * 60));
  range.setAttribute('aria-label', t('Seek position'));
  range.dataset.role = 'progress';
  progress.append(range);
  progress.append(el('span', 'player-time total-time', timeLabel(item.minutes * 60)));
  center.append(progress);
  bar.append(center);

  const extras = el('div', 'player-extras');
  const volIcon = el('span', 'player-extras__volume');
  volIcon.append(iconNode('volume'));
  extras.append(volIcon);
  const volume = el('input', 'volume-range');
  volume.type = 'range';
  volume.min = '0';
  volume.max = '1';
  volume.step = '0.01';
  volume.value = String(state.volume);
  volume.setAttribute('aria-label', t('Volume'));
  volume.dataset.role = 'volume';
  extras.append(volume);
  const reportBtn = actionButton('⚑', 'report', 'icon-button', { id: item.id });
  reportBtn.title = t('Report');
  reportBtn.setAttribute('aria-label', t('Report'));
  extras.append(reportBtn);
  bar.append(extras);
  return bar;
}

function timeLabel(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return minutes + ':' + String(secs).padStart(2, '0');
}

function renderMobileNav() {
  const nav = el('nav', 'mobile-nav');
  nav.setAttribute('aria-label', 'Navigation mobile');
  [
    ['home', 'Discover', 'discover'],
    ['search', 'Search', 'search'],
    ['music', 'Sermons', 'library'],
    ['user', 'Church admin', state.account ? (state.role === 'admin' ? 'admin' : 'dashboard') : 'login']
  ].forEach(([icon, label, page]) => {
    const button = actionButton('', 'page', 'mobile-nav__item' + (state.page === page ? ' is-current' : ''), { page });
    const mobileIcon = el('span', 'mobile-nav__icon');
    mobileIcon.append(iconNode(icon));
    button.append(mobileIcon);
    button.append(el('span', '', t(label)));
    nav.append(button);
  });
  return nav;
}

function renderDiscover() {
  const page = el('main', 'center-pane');
  const scroll = el('div', 'center-scroll');
  const title = sectionHeader(t('Friday · new sermons'), t('See all'), 'library');
  const subtitle = el('p', 'page-subtitle', t('Sermons curated by topic, Bible passage, and church.'));
  const titleWrap = el('div', 'discover-heading');
  titleWrap.append(title, subtitle);
  scroll.append(titleWrap);

  const featured = visibleSermons().find(item => item.featured) || visibleSermons()[0];
  if (featured) {
    const banner = el('section', 'feature-banner');
    const bannerCopy = el('div', 'feature-banner__copy');
    bannerCopy.append(el('span', 'eyebrow', t('WEEKLY FEATURE')));
    bannerCopy.append(el('h1', '', featured.title));
    bannerCopy.append(el('p', '', featured.speaker + ' · ' + featured.church));
    bannerCopy.append(actionButton('▶  ' + t('Listen now'), 'play', 'button button--primary', { id: featured.id }));
    banner.append(bannerCopy);
    const visual = el('div', 'feature-banner__visual');
    visual.append(waveform());
    banner.append(visual);
    scroll.append(banner);
  }

  const coverMap = { Prière: 'psalm', Foi: 'faith', Amour: 'grace', Famille: 'family', Espérance: 'hope' };
  const sermons = visibleSermons();
  if (state.apiMode && sermons.length === 0) {
    const empty = el('div', 'empty-state');
    empty.append(el('h3', '', t('The Faithify catalogue is getting ready.')));
    empty.append(el('p', 'page-subtitle', t('Published sermons with their authorizations will appear here.')));
    scroll.append(empty);
  }
  const topicCards = state.topics.slice(0, 4).map(topic => {
    const count = sermons.filter(s => sermonTopics(s).includes(topic)).length;
    return [topic, topic, coverMap[topic] || 'hope', count + ' ' + t(count > 1 ? 'sermons' : 'sermon')];
  });

  const topicsSection = el('section', 'content-section');
  topicsSection.append(sectionHeader(t('Explore by topic'), t('See all'), 'search'));
  const grid = el('div', 'topic-grid');
  topicCards.forEach(([titleText, topic, cover, description]) => grid.append(topicCard(titleText, topic, cover, description)));
  topicsSection.append(grid);
  scroll.append(topicsSection);

  const recentSection = el('section', 'content-section');
  recentSection.append(sectionHeader(t('Continue listening'), t('Open library'), 'library'));
  const list = el('div', 'track-list');
  sermons.slice(0, 4).forEach(item => list.append(trackRow(item)));
  recentSection.append(list);
  scroll.append(recentSection);
  page.append(scroll);
  return page;
}

function waveform() {
  const wave = el('div', 'hero-wave');
  [18, 32, 56, 42, 75, 48, 66, 28, 54, 36, 72, 30, 50].forEach((height, index) => {
    const bar = el('i', index % 3 === 0 ? 'hero-wave__bar is-bright' : 'hero-wave__bar');
    bar.style.height = height + '%';
    wave.append(bar);
  });
  return wave;
}

function relevanceScore(item, normalizedQuery) {
  if (!normalizedQuery) return 1;
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const title = normalizeText(item.title);
  const topics = normalizeText(sermonTopics(item).join(' '));
  const passage = normalizeText(item.passage);
  const speaker = normalizeText(item.speaker);
  const church = normalizeText(item.church);
  const description = normalizeText(item.description);
  const fullCorpus = [title, topics, passage, speaker, church, description].join(' ');

  if (!tokens.every(tok => fullCorpus.includes(tok))) return 0;

  let score = 0;
  if (title.includes(normalizedQuery)) score += 60;
  if (topics.includes(normalizedQuery)) score += 45;
  if (passage.includes(normalizedQuery)) score += 40;
  tokens.forEach(tok => {
    if (title.includes(tok)) score += 30;
    if (topics.includes(tok)) score += 25;
    if (passage.includes(tok)) score += 20;
    if (speaker.includes(tok)) score += 15;
    if (church.includes(tok)) score += 15;
    if (description.includes(tok)) score += 10;
  });
  return score;
}

function applyFilters() {
  const normalizedQuery = normalizeText(state.query);
  const filtered = visibleSermons()
    .map(item => {
      if (state.filters.church && item.church !== state.filters.church) return null;
      if (state.filters.speaker && item.speaker !== state.filters.speaker) return null;
      if (state.filters.language && item.language !== state.filters.language) return null;
      if (state.filters.topic && !sermonTopics(item).includes(state.filters.topic)) return null;
      if (state.filters.passage && item.passage !== state.filters.passage) return null;
      if (state.filters.date === '2026-10' && !String(item.dateValue).startsWith('2026-10')) return null;
      if (state.filters.date === '2026-09' && !String(item.dateValue).startsWith('2026-09')) return null;
      if (state.filters.date === 'recent' && new Date(item.dateValue) < new Date('2026-09-15')) return null;

      const score = relevanceScore(item, normalizedQuery);
      if (normalizedQuery && score <= 0) return null;
      return { item, score };
    })
    .filter(Boolean);

  filtered.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return String(b.item.dateValue).localeCompare(String(a.item.dateValue));
  });
  return filtered.map(entry => entry.item);
}

function selectFilter(label, fieldName, options, selected) {
  const wrapper = el('label', 'filter-select');
  wrapper.append(el('span', 'sr-only', t(label)));
  const select = el('select', '');
  select.dataset.filter = fieldName;
  options.forEach(([value, text]) => {
    const option = el('option', '', text);
    option.value = value;
    if (value === selected) option.selected = true;
    select.append(option);
  });
  wrapper.append(select);
  return wrapper;
}

function uniqueOptions(key) {
  const values = new Set();
  visibleSermons().forEach(item => {
    if (key === 'topic') {
      sermonTopics(item).forEach(tp => values.add(tp));
    } else if (item[key] && item[key] !== 'Référence à préciser') {
      values.add(item[key]);
    }
  });
  return [...values].map(value => [value, value]);
}

function renderSearch() {
  const page = el('main', 'center-pane');
  const scroll = el('div', 'center-scroll');
  const heading = el('div', 'search-heading');
  heading.append(el('h1', '', t('Sermon library')));
  const query = el('div', 'search-query');
  query.append(iconNode('search'));
  query.append(el('strong', '', state.query || t('Search sermons, speakers, churches…')));
  if (state.query || Object.values(state.filters).some(Boolean)) {
    const clearBtn = actionButton('×', 'clear-search', 'icon-button');
    clearBtn.setAttribute('aria-label', t('Clear filters'));
    query.append(clearBtn);
  }
  heading.append(query);
  scroll.append(heading);

  const filters = el('section', 'search-filters');
  filters.append(selectFilter('Filter by church', 'church', [['', t('All churches')]].concat(uniqueOptions('church')), state.filters.church));
  filters.append(selectFilter('Filter by speaker', 'speaker', [['', t('All speakers')]].concat(uniqueOptions('speaker')), state.filters.speaker));
  filters.append(selectFilter('Filter by language', 'language', [['', t('All languages')], ['Français', 'Français'], ['English', 'English']], state.filters.language));
  filters.append(selectFilter('Filter by topic', 'topic', [['', t('All topics')]].concat(uniqueOptions('topic')), state.filters.topic));
  filters.append(selectFilter('Filter by passage', 'passage', [['', t('All Bible passages')]].concat(uniqueOptions('passage')), state.filters.passage));
  filters.append(selectFilter('Filter by date', 'date', [
    ['', t('Any date')],
    ['recent', t('Last 30 days')],
    ['2026-10', t('October 2026')],
    ['2026-09', t('September 2026')]
  ], state.filters.date));
  scroll.append(filters);

  const results = applyFilters();
  const section = el('section', 'search-results-section');
  const resultHead = el('div', 'section-heading');
  const label = el('div', 'result-count');
  label.append(el('h2', '', t('Results for') + ' « ' + (state.query || t('Sermon library')) + ' »'));
  label.append(el('p', '', results.length + ' ' + t(results.length === 1 ? 'sermon' : 'sermons') + ' · ' + t('Ranked by relevance')));
  resultHead.append(label);
  resultHead.append(el('span', 'sort-label', t('Relevance') + ' ▾'));
  section.append(resultHead);

  if (!results.length) {
    const empty = el('div', 'empty-state');
    const emptyIcon = el('span', 'empty-state__icon');
    emptyIcon.append(iconNode('search'));
    empty.append(emptyIcon);
    empty.append(el('h3', '', t('No sermons match these filters.')));
    empty.append(actionButton(t('Clear filters'), 'clear-filters', 'button button--secondary'));
    section.append(empty);
  } else {
    const list = el('div', 'track-list');
    results.forEach(item => list.append(trackRow(item)));
    section.append(list);
  }
  scroll.append(section);
  page.append(scroll);
  return page;
}

function metadataChip(text, action, data) {
  if (!action) return el('span', 'metadata-chip', text);
  return actionButton(text, action, 'metadata-chip metadata-chip--button', data);
}

function renderSermon() {
  const item = currentSermon();
  const page = el('main', 'center-pane');
  const scroll = el('div', 'center-scroll detail-scroll');
  const hero = el('section', 'sermon-detail-hero');
  const artWrap = el('div', 'sermon-detail-hero__art-wrap');
  artWrap.append(artwork(item, 'sermon-detail__art'));
  hero.append(artWrap);

  const copyNode = el('div', 'sermon-detail-hero__copy');
  copyNode.append(el('span', 'eyebrow', t('SERMON · PUBLISHED')));
  copyNode.append(el('h1', '', item.title));
  copyNode.append(el('p', 'sermon-detail__speaker', (item.speaker || t('Unspecified speaker')) + ' · ' + item.church));
  copyNode.append(el('p', 'sermon-detail__date', item.date + ' · ' + durationLabel(item) + ' · ' + t('Audio language') + ': ' + item.language));

  const actions = el('div', 'detail-actions');
  const playLabel = (state.playing && state.currentId === item.id) ? ('Ⅱ  ' + t('Pause')) : ('▶  ' + t('Listen'));
  const playBtn = actionButton(playLabel, 'play', 'button button--primary detail-play', { id: item.id });
  playBtn.setAttribute('aria-label', t(state.playing && state.currentId === item.id ? 'Pause' : 'Listen'));
  actions.append(playBtn);

  const favoriteButton = actionButton(state.favorites.has(item.id) ? '♥' : '♡', 'favorite', 'icon-button detail-favorite' + (state.favorites.has(item.id) ? ' is-active' : ''), { id: item.id });
  favoriteButton.setAttribute('aria-label', t(state.favorites.has(item.id) ? 'Remove from favorites' : 'Add to favorites'));
  favoriteButton.title = t(state.favorites.has(item.id) ? 'Remove from favorites' : 'Save');
  actions.append(favoriteButton);

  const shareButton = actionButton('↗', 'share', 'icon-button detail-share', { id: item.id });
  shareButton.setAttribute('aria-label', t('Share'));
  shareButton.title = t('Share');
  actions.append(shareButton);

  const reportButton = actionButton('⚑', 'report', 'icon-button detail-report', { id: item.id });
  reportButton.setAttribute('aria-label', t('Report'));
  reportButton.title = t('Report');
  actions.append(reportButton);

  copyNode.append(actions);
  hero.append(copyNode);
  scroll.append(hero);

  const chips = el('div', 'metadata-chips sermon-detail-chips');
  sermonTopics(item).forEach(tp => chips.append(metadataChip(tp, 'filter-topic', { topic: tp })));
  if (item.passage && item.passage !== 'Référence à préciser') {
    chips.append(metadataChip(item.passage, 'filter-passage', { passage: item.passage }));
  }
  chips.append(metadataChip(item.church, 'filter-church', { church: item.church }));
  scroll.append(chips);

  if (item.description) scroll.append(el('p', 'sermon-detail__description', item.description));

  const related = visibleSermons().filter(other => other.id !== item.id && (other.speaker === item.speaker || other.church === item.church || other.topic === item.topic));
  const section = el('section', 'sermon-queue content-section');
  section.append(sectionHeader(t('Continue listening'), t('See all'), 'library'));
  const columnHead = el('div', 'queue-header');
  columnHead.append(el('span', '', '#'), el('span', '', t('Title')), el('span', '', t('Church')), el('span', '', '◷'));
  section.append(columnHead);
  const list = el('div', 'track-list');
  list.append(trackRow(item));
  related.slice(0, 5).forEach(other => list.append(trackRow(other)));
  section.append(list);
  scroll.append(section);
  scroll.append(el('p', 'stream-note', t('Continuous streaming · downloads are unavailable in this preview.')));
  page.append(scroll);
  return page;
}

function renderCollection() {
  const collection = state.collection || { topic: 'Espérance', title: 'Espérance', cover: 'hope', description: '' };
  const sermons = visibleSermons().filter(item => sermonTopics(item).includes(collection.topic));
  const page = el('main', 'center-pane');
  const scroll = el('div', 'center-scroll collection-scroll');
  const hero = el('section', 'collection-hero collection-hero--' + collection.cover);
  const title = el('div', 'collection-hero__title');
  title.append(el('span', 'eyebrow', t('FAITHIFY · COLLECTION')));
  title.append(el('h1', '', collection.title));
  hero.append(title);
  scroll.append(hero);

  const summary = el('section', 'collection-summary');
  summary.append(el('p', 'collection-summary__description', collection.description || t('Sermons curated by topic, Bible passage, and church.')));
  summary.append(el('p', 'collection-summary__meta', 'FAITHIFY · ' + collection.topic + ' · ' + sermons.length + ' ' + t(sermons.length === 1 ? 'sermon' : 'sermons')));
  const controls = el('div', 'collection-controls');
  if (sermons.length) controls.append(actionButton('▶  ' + t('Listen to this collection'), 'play', 'button button--primary', { id: sermons[0].id }));
  const savedCollection = state.favoriteCollections.has(collection.topic);
  controls.append(actionButton((savedCollection ? '♥  ' : '♡  ') + t(savedCollection ? 'Saved collection' : 'Save collection'), 'favorite-collection', 'button button--secondary', { topic: collection.topic }));
  controls.append(actionButton('↗  ' + t('Share'), 'share', 'button button--secondary'));
  summary.append(controls);
  scroll.append(summary);

  const section = el('section', 'collection-queue content-section');
  section.append(sectionHeader(t('Sermons in this theme'), t('Explore by topic'), 'discover'));
  const queueHead = el('div', 'queue-header');
  queueHead.append(el('span', '', '#'), el('span', '', t('Title')), el('span', '', t('Speaker')), el('span', '', '◷'));
  section.append(queueHead);
  const list = el('div', 'track-list');
  sermons.forEach(item => list.append(trackRow(item)));
  if (!sermons.length) list.append(el('p', 'empty-note', t('No sermons match these filters.')));
  section.append(list);
  scroll.append(section);
  page.append(scroll);
  return page;
}

function renderLibraryPage(favoritesOnly) {
  const items = favoritesOnly ? visibleSermons().filter(item => state.favorites.has(item.id)) : visibleSermons();
  const page = el('main', 'center-pane');
  const scroll = el('div', 'center-scroll');
  const header = el('div', 'library-page-heading');
  header.append(el('span', 'eyebrow', t(favoritesOnly ? 'FAITHIFY · FAVORITES' : 'FAITHIFY · YAOUNDÉ')));
  header.append(el('h1', '', favoritesOnly ? t('Liked sermons') : t('Sermon library')));
  header.append(el('p', 'page-subtitle', t('Sermons curated by topic, Bible passage, and church.')));
  scroll.append(header);
  const list = el('div', 'track-list');
  if (!items.length) {
    list.append(el('p', 'empty-note', t('No sermons match these filters.')));
  } else {
    items.forEach(item => list.append(trackRow(item)));
  }
  scroll.append(list);
  page.append(scroll);
  return page;
}

function statCard(label, value, note) {
  const card = el('article', 'stat-card');
  card.append(el('span', '', label));
  card.append(el('strong', '', value));
  card.append(el('small', '', note));
  return card;
}

function renderManagementNav(active) {
  const nav = el('nav', 'management-sidebar');
  const links = state.role === 'admin'
    ? [
      [t('Moderation'), 'admin', 'page'],
      [t('Parish workspace'), 'dashboard', 'page'],
      [t('Add audio'), 'upload', 'page'],
      [t('Public catalogue'), 'discover', 'page']
    ]
    : [
      [t('Overview'), 'dashboard', 'page'],
      [t('Add audio'), 'upload', 'page'],
      [t('Public catalogue'), 'discover', 'page']
    ];

  links.forEach(([label, page, action]) => {
    nav.append(actionButton(label, action, 'button ' + (active === page ? 'button--primary' : 'button--secondary') + ' management-link', { page }));
  });
  nav.append(actionButton(t('Sign out'), 'logout', 'button button--ghost management-link management-link--right'));
  return nav;
}

function renderDashboard() {
  const leader = currentLeader();
  const parish = leader.church;
  const parishSermons = allSermons().filter(item => item.church === parish);
  const publishedCount = parishSermons.filter(item => item.published && item.status === 'published').length;
  const draftCount = parishSermons.filter(item => item.status === 'draft').length;
  const unpublishedCount = parishSermons.filter(item => item.status === 'unpublished').length;

  const page = el('main', 'center-pane management-main');
  const scroll = el('div', 'center-scroll management-scroll');
  scroll.append(renderManagementNav('dashboard'));

  const heading = el('div', 'management-heading');
  const title = el('div', '');
  title.append(el('h1', '', t('Welcome back') + ', ' + leader.name));
  title.append(el('p', 'page-subtitle', parish + ' · ' + t('Publication is limited to your parish.')));
  heading.append(title);
  heading.append(actionButton('+  ' + t('New sermon'), 'new-upload', 'button button--primary'));
  scroll.append(heading);

  const cards = el('div', 'stats-grid');
  cards.append(statCard(t('Published sermons'), String(publishedCount), parish));
  cards.append(statCard(t('Drafts'), String(draftCount), t('Draft')));
  cards.append(statCard(t('Unpublished'), String(unpublishedCount), t('Church pilot · Yaoundé')));
  scroll.append(cards);

  const section = el('section', 'management-card');
  section.append(sectionHeader(t('Recent publications'), t('Add audio'), 'upload'));
  if (!parishSermons.length) {
    section.append(el('p', 'empty-note', t('No sermons in your parish yet.')));
  } else {
    parishSermons.forEach(item => {
      const row = el('article', 'moderation-row');
      const copyNode = el('div', 'moderation-row__copy');
      copyNode.append(el('strong', '', item.title));
      copyNode.append(el('small', '', (item.speaker || t('Unspecified speaker')) + ' · ' + item.date + ' · ' + item.language + ' · ' + sermonTopics(item).join(', ')));
      row.append(copyNode);

      const status = item.status || (item.published ? 'published' : 'draft');
      const statusCls = status === 'published' ? 'status--published' : status === 'draft' ? 'status--draft' : 'status--unpublished';
      const statusTxt = status === 'published' ? t('Published') : status === 'draft' ? t('Draft') : t('Unpublished');
      row.append(el('span', 'status ' + statusCls, statusTxt));

      if (status === 'draft') {
        row.append(actionButton(t('Resume'), 'edit-draft', 'button button--secondary', { id: item.id }));
      } else if (status === 'published') {
        row.append(actionButton(t('View'), 'sermon', 'button button--secondary', { id: item.id }));
        row.append(actionButton(t('Unpublish'), 'parish-unpublish', 'button button--danger', { id: item.id }));
      } else {
        row.append(actionButton(t('Republish'), 'parish-republish', 'button button--secondary', { id: item.id }));
      }
      section.append(row);
    });
  }
  scroll.append(section);
  page.append(scroll);
  return page;
}

function field(label, name, value, type, required, placeholder) {
  const wrapper = el('label', 'form-field');
  wrapper.append(el('span', 'form-field__label', t(label) + (required ? ' *' : '')));
  const input = el(type === 'textarea' ? 'textarea' : 'input', 'form-input');
  input.name = name;
  input.required = Boolean(required);
  if (type && type !== 'textarea') input.type = type;
  if (value !== undefined && value !== null) input.value = value;
  if (placeholder) input.placeholder = placeholder;
  wrapper.append(input);
  return wrapper;
}

function selectField(label, name, options, required, selectedValue) {
  const wrapper = el('label', 'form-field');
  wrapper.append(el('span', 'form-field__label', t(label) + (required ? ' *' : '')));
  const select = el('select', 'form-input');
  select.name = name;
  select.required = Boolean(required);
  options.forEach(([value, labelText]) => {
    const option = el('option', '', labelText);
    option.value = value;
    if (selectedValue && value === selectedValue) option.selected = true;
    select.append(option);
  });
  wrapper.append(select);
  return wrapper;
}

function renderUpload() {
  const leader = currentLeader();
  const draft = state.editingDraftId ? allSermons().find(item => item.id === state.editingDraftId) : null;
  const page = el('main', 'center-pane management-main');
  const scroll = el('div', 'center-scroll management-scroll');
  scroll.append(renderManagementNav('upload'));

  const breadcrumbs = el('div', 'breadcrumbs');
  breadcrumbs.append(actionButton(t('Parish workspace'), 'page', 'text-button', { page: 'dashboard' }), el('span', '', ' › '), el('span', '', t('Add audio')));
  scroll.append(breadcrumbs);

  const heading = el('div', 'management-heading');
  const title = el('div', '');
  title.append(el('h1', '', draft ? t('Edit draft') : t('Add a sermon')));
  title.append(el('p', 'page-subtitle', t('Upload an authorized audio file to your parish library.')));
  heading.append(title);
  heading.append(el('span', 'save-indicator', state.apiMode ? '●  ' + t('Draft') + ' · ' + t('local storage') : '●  ' + t('Draft') + ' · ' + t('local preview')));
  scroll.append(heading);

  const form = el('form', 'upload-form');
  form.id = 'upload-form';
  const metadata = el('section', 'form-section');
  metadata.append(el('h2', '', t('Sermon library')));

  const parishRow = el('div', 'form-grid form-grid--two');
  const parishField = field('Church', 'church', draft ? draft.church : leader.church, 'text', true);
  if (state.role !== 'admin') {
    const input = parishField.querySelector('input');
    input.readOnly = true;
    input.classList.add('form-input--readonly');
  }
  parishRow.append(parishField);
  parishRow.append(field('Speaker', 'speaker', draft ? draft.speaker : leader.name, 'text', false, 'Pasteure Grâce T.'));
  metadata.append(parishRow);

  metadata.append(field('Title', 'title', draft ? draft.title : '', 'text', true, 'Ex. Marcher dans l’amour'));

  const dateLanguage = el('div', 'form-grid form-grid--two');
  dateLanguage.append(field('Date', 'date', draft ? draft.dateValue : new Date().toISOString().slice(0, 10), 'date', true));
  dateLanguage.append(selectField('Audio language', 'language', [['Français', 'Français'], ['English', 'English']], true, draft ? draft.language : 'Français'));
  metadata.append(dateLanguage);

  const topicGroup = el('div', 'form-field');
  topicGroup.append(el('span', 'form-field__label', t('Topics') + ' * (' + t('Select at least one topic') + ')'));
  const topicPills = el('div', 'topic-picker');
  state.topics.forEach(topic => {
    const active = state.selectedTopics.includes(topic);
    topicPills.append(actionButton(topic, 'toggle-topic', 'pill' + (active ? ' is-active' : ''), { topic }));
  });
  topicGroup.append(topicPills);

  const newTopicRow = el('div', 'topic-propose');
  const newTopicInput = el('input', 'form-input');
  newTopicInput.type = 'text';
  newTopicInput.id = 'new-topic-input';
  newTopicInput.placeholder = t('Propose a new topic');
  newTopicRow.append(newTopicInput);
  newTopicRow.append(actionButton(t('Add topic'), 'add-topic', 'button button--secondary'));
  topicGroup.append(newTopicRow);
  metadata.append(topicGroup);

  metadata.append(field('Bible passage', 'passage', draft ? draft.passage : '', 'text', false, 'Ex. Romains 12:9–18'));
  metadata.append(field('Short description', 'description', draft ? draft.description : '', 'textarea', false, t('Search in metadata')));
  form.append(metadata);

  const upload = el('section', 'form-section');
  upload.append(el('h2', '', t('Audio file')));
  const drop = el('label', 'dropzone');
  drop.htmlFor = 'audio-file';
  drop.append(el('span', 'dropzone__icon', '↑'));
  drop.append(el('strong', '', t('Drop your audio here')));
  drop.append(el('small', '', t('or choose a file') + ' · MP3, WAV, M4A, OGG'));
  const audio = el('input', 'sr-only');
  audio.type = 'file';
  audio.id = 'audio-file';
  audio.name = 'audio';
  audio.accept = 'audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac';
  drop.append(audio);
  upload.append(drop);
  upload.append(el('p', 'file-name', state.pendingAudio ? (t('Selected file:') + ' ' + state.pendingAudio.name) : t('Audio only · common formats (MP3, WAV, M4A, OGG).')));
  upload.append(field('Google Drive audio link (optional if uploading a file)', 'audioDriveUrl', '', 'url', false, 'https://drive.google.com/file/d/.../view'));
  upload.append(el('p', 'form-note', t('Share the Drive file as "Anyone with the link" so Faithify can stream it.')));

  const consent = el('label', 'consent-check');
  const check = el('input', '');
  check.type = 'checkbox';
  check.name = 'consent';
  check.required = true;
  consent.append(check);
  consent.append(el('span', '', t('I confirm this audio is authorized for publication.')));
  upload.append(consent);
  upload.append(el('p', 'form-note', t('Publication is limited to your parish.')));

  const actions = el('div', 'form-actions');
  actions.append(actionButton(t('Save draft'), 'save-draft', 'button button--secondary'));
  const submit = el('button', 'button button--primary', t('Publish sermon'));
  submit.type = 'submit';
  actions.append(submit);
  form.append(upload);
  form.append(actions);
  scroll.append(form);
  page.append(scroll);
  return page;
}

function renderAdmin() {
  const page = el('main', 'center-pane management-main');
  const scroll = el('div', 'center-scroll management-scroll');
  scroll.append(renderManagementNav('admin'));

  const heading = el('div', 'management-heading');
  const title = el('div', '');
  title.append(el('h1', '', t('Moderation and access')));
  title.append(el('p', 'page-subtitle', t('Review reported content and manage authorized parish accounts.')));
  heading.append(title);
  heading.append(el('span', 'eyebrow', 'FR  ·  EN'));
  scroll.append(heading);

  const openReports = state.reports.map((report, index) => ({ report, index })).filter(entry => entry.report.open);
  const activeChurches = new Set(state.leaders.filter(l => l.active).map(l => l.church)).size;

  const cards = el('div', 'stats-grid');
  cards.append(statCard(t('Published sermons'), String(visibleSermons().length), t('Church pilot · Yaoundé')));
  cards.append(statCard(t('Open reports'), String(openReports.length), t('To review')));
  cards.append(statCard(t('Pilot churches'), String(activeChurches).padStart(2, '0'), t('2–5 planned')));
  scroll.append(cards);

  const queue = el('section', 'management-card');
  queue.append(sectionHeader(t('Review reports'), '', 'admin'));
  openReports.forEach(({ report, index }) => {
    const item = byId(report.sermonId);
    const row = el('article', 'moderation-row');
    const copyNode = el('div', 'moderation-row__copy');
    copyNode.append(el('strong', '', item.title));
    copyNode.append(el('small', '', item.church + ' · ' + report.reason));
    row.append(copyNode);
    row.append(actionButton(t('Review'), 'review-report', 'button button--secondary', { index: String(index) }));
    row.append(actionButton(t('Unpublish'), 'unpublish', 'button button--danger', { id: item.id, index: String(index) }));
    queue.append(row);
  });
  if (!openReports.length) queue.append(el('p', 'empty-note', t('No pending reports.')));
  scroll.append(queue);

  if (state.role === 'admin') {
    const proposals = el('section', 'management-card');
    proposals.append(sectionHeader(t('Topic proposals'), '', 'admin'));
    if (!state.topicProposals.length) proposals.append(el('p', 'empty-note', t('No proposals to review.')));
    state.topicProposals.forEach(proposal => {
      const row = el('article', 'moderation-row');
      const copyNode = el('div', 'moderation-row__copy');
      copyNode.append(el('strong', '', proposal.name));
      copyNode.append(el('small', '', proposal.status === 'pending' ? t('To review') : proposal.status));
      row.append(copyNode);
      if (proposal.status === 'pending') {
        row.append(actionButton(t('Accept'), 'topic-review', 'button button--secondary', { id: proposal.id, approved: 'true' }));
        row.append(actionButton(t('Decline'), 'topic-review', 'button button--danger', { id: proposal.id, approved: 'false' }));
      }
      proposals.append(row);
    });
    scroll.append(proposals);
  }

  const modCatalogue = el('section', 'management-card');
  modCatalogue.append(sectionHeader(t('Catalogue moderation'), '', 'library'));
  allSermons().forEach(item => {
    const row = el('article', 'moderation-row');
    const copyNode = el('div', 'moderation-row__copy');
    copyNode.append(el('strong', '', item.title));
    copyNode.append(el('small', '', item.church + ' · ' + (item.speaker || t('Unspecified speaker')) + ' · ' + item.language));
    row.append(copyNode);
    const itemStatus = item.status || (item.published ? 'published' : 'unpublished');
    const statusClass = itemStatus === 'published' ? 'status--published' : itemStatus === 'draft' ? 'status--draft' : 'status--unpublished';
    const statusLabel = itemStatus === 'published' ? 'Published' : itemStatus === 'draft' ? 'Draft' : 'Unpublished';
    row.append(el('span', 'status ' + statusClass, t(statusLabel)));
    if (item.status === 'draft') {
      row.append(actionButton(t('Resume'), 'edit-draft', 'button button--secondary', { id: item.id }));
    } else if (item.published) {
      row.append(actionButton(t('Unpublish'), 'admin-unpublish', 'button button--danger', { id: item.id }));
    } else {
      row.append(actionButton(t('Republish'), 'admin-republish', 'button button--secondary', { id: item.id }));
    }
    modCatalogue.append(row);
  });
  scroll.append(modCatalogue);

  const accounts = el('section', 'management-card');
  const accountsHead = el('div', 'section-heading');
  accountsHead.append(el('h2', '', t('Parish leaders')));
  accountsHead.append(actionButton('+  ' + t('Invite a leader'), 'open-invite', 'button button--secondary'));
  accounts.append(accountsHead);

  state.leaders.forEach(leader => {
    const row = el('div', 'moderation-row account-row');
    const info = el('div', 'moderation-row__copy');
    info.append(el('strong', '', leader.name + ' · ' + leader.church));
    info.append(el('small', '', leader.email));
    row.append(info);
    row.append(el('span', 'status ' + (leader.active ? 'status--published' : 'status--unpublished'), t(leader.active ? 'Active' : 'Suspended')));
    row.append(actionButton(t(leader.active ? 'Suspend' : 'Activate'), 'toggle-leader', 'text-button', { id: leader.id }));
    accounts.append(row);
  });
  scroll.append(accounts);

  if (state.apiMode && state.role === 'admin') {
    const dbCard = el('section', 'management-card');
    dbCard.append(sectionHeader(t('Database backup (.sqlite)'), '', 'admin'));
    dbCard.append(el('p', 'form-note', t('Upload this file as a new version in Google Drive to keep the same startup link on Render.')));
    const exportLink = el('a', 'button button--secondary', t('Download faithify.sqlite'));
    exportLink.href = '/api/admin/db-export';
    exportLink.setAttribute('download', 'faithify.sqlite');
    dbCard.append(exportLink);
    scroll.append(dbCard);
  }

  page.append(scroll);
  return page;
}

function renderLogin() {
  const page = el('main', 'signin-screen');
  const intro = el('section', 'signin-intro');
  intro.append(brand(false));
  intro.append(el('span', 'eyebrow', 'FAITHIFY · YAOUNDÉ'));
  intro.append(el('h1', '', t('Sermons at reach, organized by parish and theme.')));
  intro.append(el('p', '', t('A simple workspace to publish your parish’s authorized audio files.')));
  page.append(intro);

  const card = el('form', 'signin-card');
  card.id = 'login-form';
  card.append(el('h2', '', t('Parish workspace')));
  card.append(el('p', 'page-subtitle', t('Access is reserved for authorized parish leaders.')));
  card.append(field('Email address', 'email', '', 'email', true, 'grace@rccg-yaounde.org'));
  card.append(field('Password', 'password', '', 'password', true, '••••••••••'));
  const button = el('button', 'button button--primary signin-submit', t('Sign in'));
  button.type = 'submit';
  card.append(button);

  if (!state.apiMode) {
    const demoBox = el('div', 'demo-accounts');
    demoBox.append(el('span', 'form-field__label', t('Quick demo access')));
    const demoRow = el('div', 'demo-accounts__list');
    [
      ['Grâce T. (RCCG Grâce Yaoundé)', 'grace@rccg-yaounde.org'],
      ['Samuel N. (RCCG Montée Jouvence)', 'samuel@rccg-jouvence.org'],
      ['Admin Faithify', 'admin@faithify.org']
    ].forEach(([label, email]) => {
      demoRow.append(actionButton(label, 'demo-login', 'pill', { email }));
    });
    demoBox.append(demoRow);
    card.append(demoBox);
  }

  card.append(el('small', 'form-note', t('An invitation is required for access.')));
  card.append(actionButton('←  ' + t('Public catalogue'), 'page', 'text-button signin-back', { page: 'discover' }));
  page.append(card);
  return page;
}

function renderAbout() {
  const page = el('main', 'center-pane');
  const content = el('div', 'center-scroll about-page');
  content.append(brand(false));
  content.append(el('span', 'eyebrow', 'FAITHIFY · YAOUNDÉ'));
  content.append(el('h1', '', t('About Faithify')));
  content.append(el('p', 'page-subtitle', t('Independent pilot · Yaoundé')));

  const grid = el('div', 'about-grid');
  const c1 = el('div', '');
  c1.append(el('h3', '', t('Public catalogue')));
  c1.append(el('p', 'prose', t('Only authorized, published sermons appear in the public catalogue.')));
  c1.append(el('p', 'prose', t('No account is required to listen.')));
  grid.append(c1);

  const c2 = el('div', '');
  c2.append(el('h3', '', t('Interface language')));
  c2.append(el('p', 'prose', t('Interface language (FR / EN) is independent from the language spoken in each audio.')));
  c2.append(el('p', 'prose', t('Continuous streaming · downloads are unavailable in this preview.')));
  grid.append(c2);

  const c3 = el('div', '');
  c3.append(el('h3', '', 'Faithify'));
  c3.append(el('p', 'prose', t('Faithify has its own identity and logo; it does not constitute an official RCCG endorsement.')));
  grid.append(c3);

  content.append(grid);
  page.append(content);
  return page;
}

function renderModal() {
  if (!state.modal) return null;
  const overlay = el('div', 'modal-backdrop');
  overlay.dataset.action = 'dismiss-modal';

  if (state.modal.type === 'review-report') {
    const report = state.reports[state.modal.index];
    if (!report) return null;
    const item = byId(report.sermonId);
    const card = el('div', 'modal-card');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.addEventListener('click', event => event.stopPropagation());

    const header = el('div', 'modal-card__heading');
    const title = el('div', '');
    title.append(el('h2', '', t('Report details')));
    title.append(el('p', '', item.title + ' · ' + item.church));
    header.append(title);
    header.append(actionButton('×', 'dismiss-modal', 'icon-button'));
    card.append(header);

    const meta = el('div', 'report-summary');
    meta.append(el('p', 'prose', t('Reason') + ': ' + report.reason));
    if (report.details) meta.append(el('p', 'prose', t('Details') + ': ' + report.details));
    meta.append(el('p', 'prose', t('Authorization') + ': ' + (item.authorized ? t('Confirmed') : t('To confirm'))));
    card.append(meta);

    const actions = el('div', 'form-actions');
    actions.append(actionButton(t('Keep online'), 'dismiss-report', 'button button--secondary', { index: String(state.modal.index) }));
    actions.append(actionButton(t('Unpublish'), 'unpublish', 'button button--danger', { id: item.id, index: String(state.modal.index) }));
    card.append(actions);
    overlay.append(card);
    return overlay;
  }

  if (state.modal.type === 'invite-leader') {
    const form = el('form', 'modal-card');
    form.id = 'invite-form';
    form.setAttribute('role', 'dialog');
    form.setAttribute('aria-modal', 'true');
    form.addEventListener('click', event => event.stopPropagation());

    const header = el('div', 'modal-card__heading');
    const title = el('div', '');
    title.append(el('h2', '', t('Invite a leader')));
    title.append(el('p', '', t('Church pilot · Yaoundé')));
    header.append(title);
    header.append(actionButton('×', 'dismiss-modal', 'icon-button'));
    form.append(header);

    form.append(field('Leader name', 'name', '', 'text', true, 'Ex. Pasteur Paul K.'));
    form.append(field('Email address', 'email', '', 'email', true, 'paul@rccg-yaounde.org'));
    form.append(field('Church', 'church', '', 'text', true, 'RCCG Bastos Yaoundé'));

    const actions = el('div', 'form-actions');
    actions.append(actionButton(t('Cancel'), 'dismiss-modal', 'button button--secondary'));
    const submit = el('button', 'button button--primary', t('Send invitation'));
    submit.type = 'submit';
    actions.append(submit);
    form.append(actions);
    overlay.append(form);
    return overlay;
  }

  const form = el('form', 'modal-card');
  form.id = 'report-form';
  form.setAttribute('role', 'dialog');
  form.setAttribute('aria-modal', 'true');
  form.addEventListener('click', event => event.stopPropagation());
  const header = el('div', 'modal-card__heading');
  const title = el('div', '');
  title.append(el('h2', '', t('Report')));
  title.append(el('p', '', byId(state.modal.sermonId).title + ' · ' + (byId(state.modal.sermonId).speaker || t('Unspecified speaker'))));
  header.append(title);
  header.append(actionButton('×', 'dismiss-modal', 'icon-button'));
  form.append(header);
  form.append(el('strong', 'form-field__label', t('Why are you reporting this sermon?')));
  [
    [t('Incorrect information'), 'Informations inexactes'],
    [t('Rights or permission concern'), 'Question de droits ou d’autorisation'],
    [t('Other'), 'Autre']
  ].forEach(([label, value], index) => {
    const option = el('label', 'radio-option');
    const radio = el('input', '');
    radio.type = 'radio';
    radio.name = 'reason';
    radio.value = value;
    radio.required = index === 0;
    option.append(radio, el('span', '', label));
    form.append(option);
  });
  form.append(field('Optional details', 'details', '', 'textarea', false, ''));
  form.append(el('p', 'form-note', t('The team will review this report.')));
  const actions = el('div', 'form-actions');
  actions.append(actionButton(t('Cancel'), 'dismiss-modal', 'button button--secondary'));
  const submit = el('button', 'button button--primary', t('Send report'));
  submit.type = 'submit';
  actions.append(submit);
  form.append(actions);
  overlay.append(form);
  return overlay;
}

function render() {
  document.documentElement.lang = state.lang;
  app.replaceChildren();
  if (state.page === 'login') {
    app.className = 'app-shell app-shell--login';
    app.append(renderLogin());
    appendOverlay();
    bindForms();
    return;
  }

  app.className = 'app-shell' + (state.playing ? ' is-playing' : '');
  const ambientByCover = {
    hope: ['rgba(63,119,255,.25)', 'rgba(194,112,60,.18)'],
    grace: ['rgba(145,73,114,.2)', 'rgba(207,131,87,.17)'],
    love: ['rgba(129,69,159,.21)', 'rgba(196,104,99,.16)'],
    faith: ['rgba(72,112,190,.22)', 'rgba(181,145,86,.15)'],
    psalm: ['rgba(48,134,156,.2)', 'rgba(89,111,181,.16)'],
    family: ['rgba(160,111,57,.2)', 'rgba(73,113,146,.14)']
  };
  const ambient = ambientByCover[currentSermon().cover] || ambientByCover.hope;
  app.style.setProperty('--ambient-a', ambient[0]);
  app.style.setProperty('--ambient-b', ambient[1]);
  app.append(renderHeader());

  const body = el('div', 'app-body' + (state.libraryOpen ? ' app-body--library-open' : ''));
  if (state.libraryOpen) body.append(renderLibrary());
  else body.append(renderRail());

  let center;
  if (state.page === 'discover') center = renderDiscover();
  else if (state.page === 'search') center = renderSearch();
  else if (state.page === 'sermon') center = renderSermon();
  else if (state.page === 'collection') center = renderCollection();
  else if (state.page === 'dashboard') center = state.account ? renderDashboard() : renderLogin();
  else if (state.page === 'upload') center = state.account ? renderUpload() : renderLogin();
  else if (state.page === 'admin') center = state.account ? renderAdmin() : renderLogin();
  else if (state.page === 'favorites') center = renderLibraryPage(true);
  else if (state.page === 'library') center = renderLibraryPage(false);
  else center = renderAbout();

  body.append(center);
  const hasPlayableSermons = visibleSermons().length > 0;
  if (hasPlayableSermons || !state.apiMode) body.append(renderNowPlaying());
  app.append(body);
  if (hasPlayableSermons || !state.apiMode) app.append(renderPlayer());
  app.append(renderMobileNav());
  appendOverlay();
  bindForms();
  updatePlaybackDisplay();
}

function appendOverlay() {
  const modal = renderModal();
  if (modal) app.append(modal);
  if (state.toast) app.append(el('div', 'toast', state.toast));
}

function signInWithEmail(email) {
  if (state.apiMode) return;
  const cleanEmail = email.trim();
  const isAdmin = cleanEmail.toLowerCase().includes('admin');
  const leader = state.leaders.find(l => l.email.toLowerCase() === cleanEmail.toLowerCase());
  if (leader && !leader.active) {
    notify(t('This account is suspended.'));
    return;
  }
  state.account = cleanEmail;
  state.role = isAdmin ? 'admin' : 'publisher';
  state.page = state.role === 'admin' ? 'admin' : 'dashboard';
  notify(t('Demo sign-in only · authentication is not connected.'));
}

function bindForms() {
  const globalSearch = document.getElementById('global-search');
  if (globalSearch) globalSearch.addEventListener('submit', event => {
    event.preventDefault();
    const input = globalSearch.querySelector('input');
    state.query = input.value.trim();
    state.page = 'search';
    render();
  });

  const librarySearch = document.querySelector('.library-tools__search');
  if (librarySearch) librarySearch.addEventListener('input', event => {
    state.libraryQuery = event.target.value;
    const panel = event.target.closest('.library-panel');
    if (panel) panel.classList.toggle('has-query', Boolean(state.libraryQuery));
    const list = panel && panel.querySelector('.library-list');
    if (list) populateLibraryList(list);
  });

  document.querySelectorAll('[data-filter]').forEach(select => select.addEventListener('change', event => {
    state.filters[event.target.dataset.filter] = event.target.value;
    render();
  }));

  const progress = document.querySelector('[data-role="progress"]');
  if (progress) progress.addEventListener('input', event => {
    state.elapsed = Number(event.target.value);
    if (activeAudio && state.audioFiles.has(state.currentId)) activeAudio.currentTime = state.elapsed;
    updatePlaybackDisplay();
  });

  const volume = document.querySelector('[data-role="volume"]');
  if (volume) volume.addEventListener('input', event => {
    state.volume = Number(event.target.value);
    if (activeAudio) activeAudio.volume = state.volume;
  });

  const uploadFile = document.querySelector('#audio-file');
  if (uploadFile) uploadFile.addEventListener('change', event => {
    state.pendingAudio = event.target.files[0] || null;
    const label = document.querySelector('.file-name');
    if (label) label.textContent = state.pendingAudio ? (t('Selected file:') + ' ' + state.pendingAudio.name) : t('Audio only · common formats (MP3, WAV, M4A, OGG).');
  });

  const uploadForm = document.getElementById('upload-form');
  if (uploadForm) uploadForm.addEventListener('submit', event => {
    event.preventDefault();
    publishSermon(uploadForm);
  });

  const loginForm = document.getElementById('login-form');
  if (loginForm) loginForm.addEventListener('submit', event => {
    event.preventDefault();
    if (state.apiMode) {
      const data = new FormData(loginForm);
      apiRequest('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: data.get('email'), password: data.get('password') }) })
        .then(refreshApiData).then(() => { state.page = state.role === 'admin' ? 'admin' : 'dashboard'; render(); })
        .catch(error => notify(error.message));
    } else signInWithEmail(new FormData(loginForm).get('email').toString());
  });

  const reportForm = document.getElementById('report-form');
  if (reportForm) reportForm.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(reportForm);
    if (state.apiMode) {
      const data = new FormData(reportForm);
      apiRequest('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sermonId: state.modal.sermonId, reason: data.get('reason'), details: data.get('details') }) })
        .then(() => { state.modal = null; notify(t('Report sent.')); render(); })
        .catch(error => notify(error.message));
      return;
    }
    state.reports.push({
      sermonId: state.modal.sermonId,
      reason: data.get('reason').toString(),
      details: data.get('details').toString().trim(),
      open: true
    });
    state.modal = null;
    notify(t('Report sent.'));
  });

  const inviteForm = document.getElementById('invite-form');
  if (inviteForm) inviteForm.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(inviteForm);
    if (state.apiMode) {
      (async () => {
        let church = (await apiRequest('/api/admin/churches')).churches.find(item => item.name.toLowerCase() === String(data.get('church')).trim().toLowerCase());
        if (!church) church = await apiRequest('/api/admin/churches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: data.get('church') }) });
        const result = await apiRequest('/api/admin/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: data.get('name'), email: data.get('email'), churchId: church.id }) });
        state.modal = null;
        await refreshApiData();
        notify('Compte créé · mot de passe provisoire : ' + result.temporaryPassword);
        render();
      })().catch(error => notify(error.message));
      return;
    }
    state.leaders.push({
      id: 'l-' + Date.now(),
      name: data.get('name').toString().trim(),
      email: data.get('email').toString().trim(),
      church: data.get('church').toString().trim(),
      active: true
    });
    state.modal = null;
    notify(t('Leader invited.'));
  });
}

function saveDraftFromForm(form) {
  if (state.apiMode) {
    const data = new FormData(form);
    data.set('topics', JSON.stringify(state.selectedTopics));
    const id = state.editingDraftId;
    const url = id ? '/api/my/sermons/' + encodeURIComponent(id) : '/api/my/drafts';
    apiRequest(url, { method: id ? 'PATCH' : 'POST', body: data })
      .then(refreshApiData).then(() => { state.editingDraftId = null; state.pendingAudio = null; state.page = 'dashboard'; notify(t('Draft saved.')); render(); })
      .catch(error => notify(error.message));
    return;
  }
  const data = new FormData(form);
  const title = data.get('title').toString().trim() || t('Untitled sermon');
  const church = data.get('church').toString().trim() || currentLeaderChurch();
  const dateValue = data.get('date').toString() || new Date().toISOString().slice(0, 10);
  const topics = state.selectedTopics.length ? [...state.selectedTopics] : ['Espérance'];
  const existing = state.editingDraftId ? state.userSermons.find(item => item.id === state.editingDraftId) : null;

  if (existing) {
    existing.title = title;
    existing.speaker = data.get('speaker').toString().trim() || t('Unspecified speaker');
    existing.church = church;
    existing.date = dateValue;
    existing.dateValue = dateValue;
    existing.language = data.get('language').toString();
    existing.topic = topics[0];
    existing.topics = topics;
    existing.passage = data.get('passage').toString().trim() || 'Référence à préciser';
    existing.description = data.get('description').toString().trim();
    if (state.pendingAudio) {
      state.audioFiles.set(existing.id, URL.createObjectURL(state.pendingAudio));
      existing.minutes = Math.max(1, Math.round((state.pendingAudio.size / 16000) / 60));
    }
  } else {
    const id = 'draft-' + Date.now();
    if (state.pendingAudio) state.audioFiles.set(id, URL.createObjectURL(state.pendingAudio));
    state.userSermons.unshift({
      id,
      title,
      speaker: data.get('speaker').toString().trim() || t('Unspecified speaker'),
      church,
      date: dateValue,
      dateValue,
      language: data.get('language').toString(),
      minutes: state.pendingAudio ? Math.max(1, Math.round((state.pendingAudio.size / 16000) / 60)) : 20,
      topic: topics[0],
      topics,
      passage: data.get('passage').toString().trim() || 'Référence à préciser',
      description: data.get('description').toString().trim(),
      cover: 'hope',
      published: false,
      authorized: false,
      status: 'draft',
      uploadedBy: state.account || currentLeader().email,
      createdAt: new Date().toISOString().slice(0, 10),
      publishedAt: ''
    });
  }
  state.editingDraftId = null;
  state.pendingAudio = null;
  state.page = 'dashboard';
  notify(t('Draft saved.'));
}

function publishSermon(form) {
  if (state.apiMode) {
    const data = new FormData(form);
    data.set('topics', JSON.stringify(state.selectedTopics));
    const id = state.editingDraftId;
    const url = id ? '/api/my/sermons/' + encodeURIComponent(id) + '/publish' : '/api/sermons';
    apiRequest(url, { method: 'POST', body: data })
      .then(result => { if (result.sermon) state.currentId = result.sermon.id; return refreshApiData(); }).then(() => { state.elapsed = 0; state.playing = false; state.editingDraftId = null; state.pendingAudio = null; state.page = state.role === 'admin' ? 'admin' : 'dashboard'; notify(t('Sermon published.')); render(); })
      .catch(error => notify(error.message));
    return;
  }
  const data = new FormData(form);
  const existing = state.editingDraftId ? state.userSermons.find(item => item.id === state.editingDraftId) : null;
  const audioDriveUrl = (data.get('audioDriveUrl') || '').toString().trim();
  const hasAudio = Boolean(state.pendingAudio || audioDriveUrl || (existing && state.audioFiles.has(existing.id)));
  const consent = form.querySelector('[name="consent"]').checked;
  const title = data.get('title').toString().trim();
  const church = data.get('church').toString().trim() || currentLeaderChurch();
  const dateValue = data.get('date').toString();
  const language = data.get('language').toString();

  if (!hasAudio || !consent || !title || !church || !dateValue || !language || !state.selectedTopics.length) {
    notify(t('Enter a title, date, language, at least one topic, audio file, and authorization confirmation.'));
    return;
  }

  const topics = [...state.selectedTopics];
  const id = existing ? existing.id : ('local-' + Date.now());
  if (state.pendingAudio) {
    state.audioFiles.set(id, URL.createObjectURL(state.pendingAudio));
  }

  const record = {
    id,
    title,
    speaker: data.get('speaker').toString().trim() || t('Unspecified speaker'),
    church,
    date: dateValue,
    dateValue,
    language,
    minutes: state.pendingAudio ? Math.max(1, Math.round((state.pendingAudio.size / 16000) / 60)) : (existing ? existing.minutes : 25),
    topic: topics[0],
    topics,
    passage: data.get('passage').toString().trim() || 'Référence à préciser',
    description: data.get('description').toString().trim(),
    cover: 'hope',
    published: true,
    authorized: true,
    status: 'published',
    uploadedBy: state.account || currentLeader().email,
    createdAt: existing ? existing.createdAt : new Date().toISOString().slice(0, 10),
    publishedAt: new Date().toISOString().slice(0, 10)
  };

  if (existing) {
    Object.assign(existing, record);
  } else {
    state.userSermons.unshift(record);
  }

  state.currentId = id;
  state.elapsed = 0;
  state.playing = false;
  state.editingDraftId = null;
  state.pendingAudio = null;
  state.page = 'dashboard';
  notify(t('Sermon published in this preview.'));
}

function handleAction(event) {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  if (action === 'page') {
    state.page = target.dataset.page || 'discover';
    render();
  } else if (action === 'sermon') {
    state.currentId = target.dataset.id;
    state.page = 'sermon';
    state.elapsed = 0;
    render();
  } else if (action === 'play') {
    const id = target.dataset.id || state.currentId;
    if (state.currentId !== id) state.elapsed = 0;
    setPlaying(id);
  } else if (action === 'favorite') {
    toggleFavorite(target.dataset.id || state.currentId);
  } else if (action === 'topic') {
    state.collection = {
      topic: target.dataset.topic,
      title: target.dataset.title || target.dataset.topic,
      cover: target.dataset.cover || 'hope',
      description: target.dataset.description || ''
    };
    state.query = '';
    state.page = 'collection';
    render();
  } else if (action === 'filter-speaker') {
    state.filters = { church: '', speaker: target.dataset.speaker || '', language: '', topic: '', passage: '', date: '' };
    state.query = '';
    state.page = 'search';
    render();
  } else if (action === 'filter-church') {
    state.filters = { church: target.dataset.church || '', speaker: '', language: '', topic: '', passage: '', date: '' };
    state.query = '';
    state.page = 'search';
    render();
  } else if (action === 'filter-topic') {
    state.filters = { church: '', speaker: '', language: '', topic: target.dataset.topic || '', passage: '', date: '' };
    state.query = '';
    state.page = 'search';
    render();
  } else if (action === 'filter-passage') {
    state.filters = { church: '', speaker: '', language: '', topic: '', passage: target.dataset.passage || '', date: '' };
    state.query = '';
    state.page = 'search';
    render();
  } else if (action === 'favorite-collection') {
    const topic = target.dataset.topic;
    if (state.favoriteCollections.has(topic)) state.favoriteCollections.delete(topic);
    else state.favoriteCollections.add(topic);
    render();
  } else if (action === 'follow-speaker') {
    const speaker = target.dataset.speaker;
    if (state.followedSpeakers.has(speaker)) state.followedSpeakers.delete(speaker);
    else state.followedSpeakers.add(speaker);
    render();
  } else if (action === 'language') {
    state.lang = state.lang === 'fr' ? 'en' : 'fr';
    render();
  } else if (action === 'toggle-library') {
    state.libraryOpen = !state.libraryOpen;
    render();
  } else if (action === 'clear-search' || action === 'clear-filters') {
    state.query = '';
    state.filters = { church: '', speaker: '', language: '', topic: '', passage: '', date: '' };
    render();
  } else if (action === 'report') {
    state.modal = { type: 'report', sermonId: target.dataset.id || state.currentId };
    render();
  } else if (action === 'dismiss-modal') {
    state.modal = null;
    render();
  } else if (action === 'new-upload') {
    state.editingDraftId = null;
    state.pendingAudio = null;
    state.selectedTopics = ['Amour'];
    state.page = 'upload';
    render();
  } else if (action === 'edit-draft') {
    const draft = allSermons().find(item => item.id === target.dataset.id);
    if (draft) {
      state.editingDraftId = draft.id;
      state.selectedTopics = sermonTopics(draft);
      state.pendingAudio = null;
      state.page = 'upload';
      render();
    }
  } else if (action === 'toggle-topic') {
    const topic = target.dataset.topic;
    if (state.selectedTopics.includes(topic)) {
      if (state.selectedTopics.length > 1) {
        state.selectedTopics = state.selectedTopics.filter(item => item !== topic);
      }
    } else {
      state.selectedTopics.push(topic);
    }
    render();
  } else if (action === 'add-topic') {
    const input = document.getElementById('new-topic-input');
    const raw = input ? input.value.trim() : '';
    if (!raw) {
      notify(t('Enter a topic name first.'));
      return;
    }
    const existing = state.topics.find(tp => normalizeText(tp) === normalizeText(raw));
    const chosen = existing || raw;
    if (!existing && state.apiMode) {
      apiRequest('/api/topic-proposals', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: raw }) })
        .then(() => notify(t('Proposal sent to moderation.'))).catch(error => notify(error.message));
      return;
    }
    if (!existing) state.topics.push(chosen);
    if (!state.selectedTopics.includes(chosen)) state.selectedTopics.push(chosen);
    notify(t('Topic added to the shared list.'));
  } else if (action === 'save-draft') {
    const form = document.getElementById('upload-form');
    if (form) saveDraftFromForm(form);
  } else if (action === 'parish-unpublish') {
    const item = byId(target.dataset.id);
    if (state.apiMode) {
      apiRequest('/api/my/sermons/' + encodeURIComponent(target.dataset.id) + '/unpublish', { method: 'POST' }).then(refreshApiData).then(render).catch(error => notify(error.message));
      return;
    }
    if (item && (item.church === currentLeaderChurch() || state.role === 'admin')) {
      item.published = false;
      item.status = 'unpublished';
      notify(t('This item was unpublished in the preview.'));
    }
  } else if (action === 'parish-republish') {
    const item = byId(target.dataset.id);
    if (state.apiMode) {
      apiRequest('/api/my/sermons/' + encodeURIComponent(target.dataset.id) + '/publish', { method: 'POST', body: new FormData() }).then(refreshApiData).then(render).catch(error => notify(error.message));
      return;
    }
    if (item && item.authorized && (item.church === currentLeaderChurch() || state.role === 'admin')) {
      item.published = true;
      item.status = 'published';
      notify(t('This item was republished in the preview.'));
    }
  } else if (action === 'review-report') {
    state.modal = { type: 'review-report', index: Number(target.dataset.index) };
    render();
  } else if (action === 'topic-review') {
    apiRequest('/api/admin/topic-proposals/' + encodeURIComponent(target.dataset.id) + '/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approved: target.dataset.approved === 'true' })
    }).then(refreshApiData).then(render).catch(error => notify(error.message));
  } else if (action === 'dismiss-report') {
    const index = Number(target.dataset.index);
    if (state.apiMode && state.reports[index]) {
      const report = state.reports[index];
      state.modal = null;
      apiRequest('/api/admin/reports/' + encodeURIComponent(report.id) + '/close', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ unpublish: false }) }).then(refreshApiData).then(render).catch(error => notify(error.message));
      return;
    }
    if (state.reports[index]) state.reports[index].open = false;
    state.modal = null;
    notify(t('Report closed. Content kept online.'));
  } else if (action === 'unpublish') {
    const item = byId(target.dataset.id);
    if (state.apiMode) {
      const report = state.reports[Number(target.dataset.index)];
      const path = report ? '/api/admin/reports/' + encodeURIComponent(report.id) + '/close' : '/api/admin/sermons/' + encodeURIComponent(target.dataset.id) + '/unpublish';
      apiRequest(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ unpublish: true }) }).then(refreshApiData).then(() => { state.modal = null; render(); }).catch(error => notify(error.message));
      return;
    }
    item.published = false;
    item.status = 'unpublished';
    const index = Number(target.dataset.index);
    if (state.reports[index]) state.reports[index].open = false;
    state.modal = null;
    notify(t('This item was unpublished in the preview.'));
  } else if (action === 'admin-unpublish') {
    const item = byId(target.dataset.id);
    if (state.apiMode) {
      apiRequest('/api/admin/sermons/' + encodeURIComponent(target.dataset.id) + '/unpublish', { method: 'POST' }).then(refreshApiData).then(render).catch(error => notify(error.message));
      return;
    }
    item.published = false;
    item.status = 'unpublished';
    notify(t('This item was unpublished in the preview.'));
  } else if (action === 'admin-republish') {
    const item = byId(target.dataset.id);
    if (state.apiMode) {
      apiRequest('/api/my/sermons/' + encodeURIComponent(target.dataset.id) + '/publish', { method: 'POST', body: new FormData() }).then(refreshApiData).then(render).catch(error => notify(error.message));
      return;
    }
    if (item.authorized) {
      item.published = true;
      item.status = 'published';
      notify(t('This item was republished in the preview.'));
    }
  } else if (action === 'open-invite') {
    state.modal = { type: 'invite-leader' };
    render();
  } else if (action === 'toggle-leader') {
    const leader = state.leaders.find(l => l.id === target.dataset.id);
    if (leader) {
      if (state.apiMode) {
        apiRequest('/api/admin/users/' + encodeURIComponent(leader.id), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ active: !leader.active }) }).then(refreshApiData).then(render).catch(error => notify(error.message));
        return;
      }
      leader.active = !leader.active;
      render();
    }
  } else if (action === 'demo-login') {
    signInWithEmail(target.dataset.email || 'grace@rccg-yaounde.org');
  } else if (action === 'logout') {
    if (state.apiMode) {
      apiRequest('/api/auth/logout', { method: 'POST' }).then(refreshApiData).then(() => { state.page = 'discover'; render(); }).catch(error => notify(error.message));
      return;
    }
    state.account = null;
    state.role = 'publisher';
    state.page = 'discover';
    notify(t('Signed out.'));
  } else if (action === 'back-15') {
    state.elapsed = Math.max(0, state.elapsed - 15);
    if (activeAudio && (state.audioFiles.has(state.currentId) || currentSermon().audioUrl)) activeAudio.currentTime = state.elapsed;
    updatePlaybackDisplay();
  } else if (action === 'forward-15') {
    state.elapsed = Math.min(currentSermon().minutes * 60, state.elapsed + 15);
    if (activeAudio && (state.audioFiles.has(state.currentId) || currentSermon().audioUrl)) activeAudio.currentTime = state.elapsed;
    updatePlaybackDisplay();
  } else if (action === 'share') {
    const url = new URL(location.href);
    url.hash = 'sermon/' + state.currentId;
    if (navigator.clipboard) navigator.clipboard.writeText(url.href).then(() => notify(t('Link copied.')));
    else notify(url.href);
  } else if (action === 'back') {
    state.page = state.page === 'sermon' ? 'search' : 'discover';
    render();
  } else if (action === 'forward') {
    state.page = 'discover';
    render();
  } else if (action === 'account') {
    state.page = state.account ? (state.role === 'admin' ? 'admin' : 'dashboard') : 'login';
    render();
  } else if (action === 'library-tab') {
    state.libraryTab = target.dataset.tab || 'Playlists';
    render();
  } else if (action === 'help') {
    state.page = 'about';
    render();
  } else if (action === 'sort' || action === 'more' || action === 'shuffle') {
    notify(t('Ranked by relevance'));
  }
}

function setButtonIcon(button, iconName) {
  const existingSvg = button.querySelector('svg.ui-icon');
  const nextSvg = iconNode(iconName);
  if (existingSvg) existingSvg.replaceWith(nextSvg);
  else button.prepend(nextSvg);
}

function updatePlaybackDisplay() {
  const item = currentSermon();
  document.querySelectorAll('.elapsed-time').forEach(node => { node.textContent = timeLabel(state.elapsed); });
  document.querySelectorAll('.total-time').forEach(node => { node.textContent = timeLabel(item.minutes * 60); });
  document.querySelectorAll('[data-role="progress"]').forEach(input => {
    input.max = String(item.minutes * 60);
    input.value = String(state.elapsed);
  });
  document.querySelectorAll('.play-small,.play-main').forEach(button => {
    const isThisPlaying = state.playing && (button.dataset.id === state.currentId || !button.dataset.id);
    setButtonIcon(button, isThisPlaying ? 'pause' : 'play');
  });
}

async function apiRequest(path, options = {}) {
  const response = await fetch(apiUrl(path), { credentials: 'include', ...options });
  const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'La requête a échoué.');
  return data;
}

function apiSermon(item) {
  return { ...item, minutes: item.minutes || Math.max(1, Math.round((item.durationSeconds || 0) / 60)), authorized: Boolean(item.authorized), published: item.status === 'published', date: item.date || '', topics: item.topics || [] };
}

async function refreshApiData() {
  const [publicResult, topicResult, me] = await Promise.all([
    apiRequest('/api/sermons'), apiRequest('/api/topics'), apiRequest('/api/auth/me')
  ]);
  state.publicSermons = publicResult.sermons.map(apiSermon);
  state.topics = topicResult.topics;
  state.apiUser = me.user || null;
  state.account = state.apiUser ? state.apiUser.email : null;
  state.role = state.apiUser ? state.apiUser.role : 'publisher';
  state.userSermons = [];
  state.leaders = [];
  state.reports = [];
  if (state.apiUser) {
    const mine = await apiRequest('/api/my/sermons');
    state.userSermons = mine.sermons.map(apiSermon);
    if (state.apiUser.role === 'admin') {
      const [users, reports, proposals] = await Promise.all([apiRequest('/api/admin/users'), apiRequest('/api/admin/reports'), apiRequest('/api/admin/topic-proposals')]);
      state.leaders = users.users.map(user => ({ ...user, church: user.church || '', active: user.active }));
      state.reports = reports.reports.map(report => ({ ...report, open: report.status === 'open' }));
      state.topicProposals = proposals.proposals;
    } else {
      state.leaders = [{ ...state.apiUser, church: state.apiUser.church || '' }];
      state.topicProposals = [];
    }
  }
  const current = allSermons().find(item => item.id === state.currentId);
  if (!current || !current.published) {
    const first = visibleSermons()[0];
    if (first) { state.currentId = first.id; state.elapsed = 0; }
    else { state.currentId = ''; state.playing = false; }
  }
}

async function startBackend() {
  try {
    await apiRequest('/api/health');
    state.apiMode = true;
    await refreshApiData();
  } catch {
    state.apiMode = false;
  }
  render();
}

app.addEventListener('click', handleAction);
app.addEventListener('keydown', event => {
  if (event.key === 'Escape' && state.modal) { state.modal = null; render(); }
  if (event.key === 'Enter' && event.target.classList.contains('topic-card')) handleAction(event);
});
app.addEventListener('submit', event => {
  if (event.target.id === 'global-search') return;
});

setInterval(() => {
  if (!state.playing || state.audioFiles.has(state.currentId) || (state.apiMode && currentSermon().audioUrl)) return;
  const item = currentSermon();
  state.elapsed = state.elapsed >= item.minutes * 60 ? 0 : state.elapsed + 1;
  updatePlaybackDisplay();
}, 1000);

startBackend();
