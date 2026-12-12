# Allô Mairie — API backend

API REST du service **Allô Mairie**, qui permet aux citoyens de signaler des problèmes dans leur commune et aux équipes municipales de les suivre et de les traiter.

## Fonctionnalités

- **Comptes et authentification** : inscription citoyenne, connexion, consultation du profil, liste des utilisateurs, changement de mot de passe sécurisé par code OTP envoyé par e-mail et récupération du jeton de renouvellement.
- **Rôles et accès** : `citoyen`, `agent_municipale`, `admin` et `superuser`. Les agents consultent leurs signalements attribués ; les administrateurs et superutilisateurs gèrent les utilisateurs et les assignations.
- **Signalements** : création avec description, lieu, catégorie, commune, coordonnées géographiques et pièces jointes ; consultation par identifiant, catégorie, statut, date, commune ou utilisateur ; mise à jour du statut avec motif de rejet obligatoire.
- **Médias** : réception de plusieurs images ou vidéos, compression des images en WebP et des vidéos en MP4, puis accès aux fichiers servis sous `/uploads`.
- **Votes** : soutien à un signalement, consultation de son propre vote et de ses votes, et comptage des votes favorables. Un utilisateur ne peut pas voter pour son propre signalement ; un nouveau vote inverse son vote précédent.
- **Assignations** : affectation d’un signalement à un agent, consultation des agents et de leurs signalements par commune, et consultation par l’agent de ses propres affectations.
- **Communes et catégories** : consultation des listes et des éléments individuels.
- **Prévention des signalements abusifs** : avertissement par e-mail à partir de cinq signalements rejetés dans une journée (fuseau `Africa/Douala`) et désactivation du compte à partir de quinze rejets distincts sur la durée du compte. Une route publique expose les utilisateurs ayant atteint le seuil journalier.
- **E-mails transactionnels** : envoi via Resend pour les affectations, les changements de rôle et les événements de suivi ou de prévention associés aux signalements.
- **Documentation API** : spécification OpenAPI disponible dans `docs/openapi.yaml`, servie par `/api-docs/openapi.yaml`.

## Technologies

- Node.js, TypeScript et Express 5
- Helmet pour les en-têtes HTTP de sécurité
- express-rate-limit pour limiter les tentatives de connexion
- PostgreSQL et Prisma
- Validation des entrées avec Zod
- Authentification par JWT stockés dans des cookies
- Multer, Sharp et FFmpeg pour les médias
- Resend pour les e-mails

## Démarrage

Prérequis : Node.js et une base de données PostgreSQL accessible.

```powershell
npm install
Copy-Item .env.example .env
```

Renseignez les valeurs dans `.env`, puis générez le client Prisma et appliquez les migrations :

```powershell
npx prisma generate
npx prisma migrate deploy
```

Lancer le serveur en développement :

```powershell
npm run dev
```

Compiler et lancer la version compilée :

```powershell
npm run build
npm start
```

Le serveur écoute sur `http://localhost:3000` par défaut. Le port peut être remplacé avec `PORT`.

### Variables d’environnement

| Variable | Utilisation |
| --- | --- |
| `PORT` | Port HTTP du serveur (facultatif, valeur par défaut : `3000`) |
| `DATABASE_URL` | URL de connexion PostgreSQL |
| `CORS_ORIGIN` | Origine exacte autorisée par CORS (ex. `http://localhost:5173` en développement ; remplacer par le domaine du front en production) |
| `SECRET_KEY_JWT` | Clé de signature du jeton d’accès |
| `SECRET_REFRESH_JWT` | Clé de signature du jeton de renouvellement |
| `EXPIRE_TOKEN` | Durée du jeton d’accès, en secondes |
| `EXPIRE_REFRESH_TOKEN` | Durée du jeton de renouvellement, en secondes (par défaut : valeur de `EXPIRE_TOKEN`; `604800` correspond à 7 jours) |
| `RESEND_API_KEY` | Clé API Resend pour l’envoi des e-mails |

## API

Préfixe commun : `/api/v1`. Les routes protégées utilisent le cookie `access_token`, posé lors de la connexion. Les cookies sont `HttpOnly`, `Secure` et configurés avec `SameSite=Lax` ; HTTPS est donc nécessaire pour leur utilisation dans un navigateur.

Les routes qui renvoient des listes acceptent `?page=1&limit=20`. La taille par défaut est 20 éléments et la taille maximale est 100. Les réponses incluent les métadonnées de pagination ; les paramètres non valides renvoient `400`. La connexion est limitée à cinq tentatives par adresse IP sur une fenêtre de 15 minutes.

Helmet ajoute les en-têtes HTTP de sécurité. CORS n’autorise que l’origine exacte définie dans `CORS_ORIGIN` ; configurez-la avec l’origine Vite en développement (`http://localhost:5173`) et avec l’origine publique réelle du frontend en production.

### Authentification — `/auth`

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| `POST` | `/auth` | Public | Créer un compte citoyen |
| `POST` | `/auth/login` | Public | Se connecter et obtenir les cookies de session (le corps renvoie seulement l’access token) |
| `POST` | `/auth/refresh` | Cookie `refresh_token` | Vérifier le refresh token et renouveler le cookie `access_token` |

### Utilisateurs — `/users`

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| `GET` | `/users/abusive` | Public | Lister les utilisateurs au seuil journalier de rejets |
| `GET` | `/users` | Authentifié | Lister les utilisateurs |
| `GET` | `/users/me` | Authentifié | Consulter son profil |
| `POST` | `/users/updatepassword/otp` | Authentifié | Demander un code OTP à 6 chiffres envoyé à l’adresse e-mail du compte (valable 5 minutes) |
| `POST` | `/users/updatepassword/verify` | Authentifié | Vérifier le code OTP (`{ "code": "123456" }` ; 3 tentatives maximum) |
| `PATCH` | `/users/updatepassword` | Authentifié + OTP vérifié | Modifier le mot de passe (`{ "password": "..." }`) |
| `PATCH` | `/users/updaterole` | Admin ou superutilisateur | Modifier le rôle d’un utilisateur |

### Communes et catégories

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| `GET` | `/commune` | Public | Lister les communes |
| `GET` | `/commune/:id` | Public | Consulter une commune |
| `GET` | `/cat` | Public | Lister les catégories |
| `GET` | `/cat/:id` | Public | Consulter une catégorie |

### Signalements — `/sign`

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| `POST` | `/sign` | Authentifié | Créer un signalement |
| `GET` | `/sign` | Public | Lister les signalements |
| `GET` | `/sign/me` | Authentifié | Lister ses signalements |
| `GET` | `/sign/:id` | Public | Consulter un signalement |
| `GET` | `/sign/cat/:categorie` | Public | Filtrer par catégorie |
| `GET` | `/sign/time` | Public | Consulter les signalements par date |
| `GET` | `/sign/status/:status` | Public | Filtrer par statut |
| `GET` | `/sign/commune/:communeId` | Public | Filtrer par commune |
| `PATCH` | `/sign/:id` | Admin ou superutilisateur | Modifier le statut ; un motif est requis en cas de rejet |

Pour les pièces jointes de `POST /sign`, envoyer un formulaire `multipart/form-data` avec le champ de fichier `image`. Jusqu’à trois fichiers de 50 Mo chacun sont acceptés. Les types pris en charge sont WebP, PNG, JPG/JPEG, MP4, QuickTime et WebM. Les fichiers compressés sont servis sous `/uploads/signalement/...`.

Statuts des signalements : `reçus`, `en_cours`, `refusé` et `resolus`.

### Votes — `/votes`

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| `POST` | `/votes` | Authentifié | Enregistrer ou inverser son vote favorable (`vote: true`) |
| `GET` | `/votes/me` | Authentifié | Lister ses votes |
| `GET` | `/votes/signalement/:signalementId/me` | Authentifié | Vérifier si l’on a voté |
| `GET` | `/votes/signalement/:signalementId/count` | Public | Compter les votes favorables |

### Assignations — `/assigner`

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| `GET` | `/assigner/mes-signalements` | Agent municipal ou superutilisateur | Consulter ses signalements attribués |
| `GET` | `/assigner/commune/:communeId` | Admin ou superutilisateur | Consulter les agents et leurs assignations d’une commune |
| `POST` | `/assigner` | Admin ou superutilisateur | Attribuer un signalement à un agent |

### Administration — `/admin`

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| `GET` | `/admin` | Admin ou superutilisateur | Consulter les utilisateurs et agents de sa commune |

## Modèle de données

La base PostgreSQL contient les entités principales suivantes : utilisateurs, communes, catégories, signalements, assignations, votes, rejets de signalements et avertissements journaliers. Les identifiants sont des UUID ; les signalements relient leur auteur, leur catégorie et leur commune.

Des index sont définis sur les colonnes `categorie` et `status` des signalements afin d’accélérer les filtres correspondants.

## Tests

Le script `npm test` est actuellement un placeholder et ne lance pas de suite de tests. La commande `npm run build` vérifie la compilation TypeScript.
