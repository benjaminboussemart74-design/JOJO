# Journal Officiel - Application Web & Mobile

## Objectif du projet

Créer une application web et mobile (iOS) qui affiche quotidiennement le Journal Officiel français avec :
- Un affichage amélioré par rapport au site officiel
- La possibilité pour les utilisateurs de sauvegarder les arrêts qui les intéressent
- Une architecture modulaire

## Fonctionnalités principales

1. **Affichage quotidien du Journal Officiel**
   - Récupération automatique des publications du jour
   - Présentation claire et lisible

2. **Meilleure expérience utilisateur**
   - Interface moderne et intuitive
   - Navigation facilitée entre les sections
   - Recherche et filtrage

3. **Sauvegarde des arrêts favoris**
   - Système de favoris/bookmarks
   - Historique des arrêts sauvegardés
   - Organisation personnelle (tags, dossiers)

4. **Architecture modulaire**
   - Séparation claire frontend/backend
   - API REST réutilisable
   - Code partagé entre web et mobile

## Stack technique

- **Backend** : Node.js + Express + TypeScript
- **Frontend Web** : React + TypeScript
- **Mobile iOS** : React Native
- **Base de données** : SQLite (local) + PostgreSQL (serveur)
- **Stockage favoris** : AsyncStorage (mobile) / LocalStorage (web) - sans auth pour V1
- **Monorepo** : pnpm workspaces pour partager le code

## Source de données

**API PISTE (DILA)** - Solution officielle utilisée

- Portail : https://piste.gouv.fr
- Documentation : API Légifrance v2.4.2
- Authentification : OAuth2 (client_credentials)

### Configuration requise

Fichier `apps/api/.env` :
```
PISTE_CLIENT_ID=xxx
PISTE_CLIENT_SECRET=xxx
PISTE_API_KEY=xxx
```

### Endpoints PISTE utilisés

| Endpoint | Body | Description |
|----------|------|-------------|
| `POST /consult/lastNJo` | `{ "nbElement": 30 }` | Récupère les N derniers JO (JORFCONT) |
| `POST /consult/jorfCont` | `{ "id": "JORFCONT...", "pageNumber": 1, "pageSize": 10 }` | Détail d'un container JO |
| `POST /consult/jorf` | `{ "textCid": "JORFTEXT..." }` | Contenu complet d'un texte JORF ⚠️ Utiliser `textCid` (pas `textId`) |

### Flux de récupération du JO

1. **lastNJo** → Récupère les JORFCONT (identifiants des JO)
2. Chaque JORFCONT contient déjà la structure avec les JORFTEXT (textes)
3. **jorf** avec `textCid` → Récupère le contenu détaillé d'un JORFTEXT (visas, articles, signataires)

## Historique des décisions

| Date | Décision |
|------|----------|
| 2026-02-23 | Initialisation du projet |
| 2026-02-23 | Backend : Node.js + Express + TypeScript |
| 2026-02-23 | Frontend : React + React Native (code partagé) |
| 2026-02-23 | V1 sans authentification (favoris stockés localement) |
| 2026-02-23 | Architecture monorepo avec pnpm workspaces |
| 2026-02-23 | Utilisation de l'API PISTE au lieu du scraping |

## Structure du projet

```
journal-officiel/
├── apps/
│   ├── api/                    # Backend Express
│   │   ├── src/
│   │   │   ├── routes/         # Routes API REST
│   │   │   ├── services/       # Logique métier
│   │   │   │   ├── scraper/    # Récupération JO
│   │   │   │   └── parser/     # Parsing des documents
│   │   │   ├── models/         # Modèles de données
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   ├── web/                    # Frontend React (Vite)
│   │   ├── src/
│   │   │   ├── components/     # Composants UI
│   │   │   ├── pages/          # Pages de l'app
│   │   │   ├── hooks/          # Custom hooks
│   │   │   └── stores/         # État global (favoris)
│   │   └── package.json
│   │
│   └── mobile/                 # App React Native
│       ├── src/
│       │   ├── screens/        # Écrans
│       │   ├── components/     # Composants
│       │   └── navigation/     # Navigation
│       └── package.json
│
├── packages/
│   ├── shared/                 # Code partagé
│   │   ├── types/              # Types TypeScript communs
│   │   ├── utils/              # Utilitaires
│   │   └── api-client/         # Client API partagé
│   │
│   └── ui/                     # Composants UI partagés (optionnel)
│
├── pnpm-workspace.yaml
├── package.json
├── tsconfig.base.json
└── claude.md                   # Cette documentation
```

## Notes de développement

### 2026-02-23 - Initialisation
- Création du fichier claude.md pour documenter le projet
- Définition des objectifs principaux
- Choix de la stack technique :
  - Monorepo pour maximiser le partage de code
  - TypeScript partout pour la cohérence
  - V1 sans auth pour un lancement rapide

### 2026-02-23 - Mise en place de la structure
- Création du monorepo pnpm avec workspaces
- Configuration TypeScript partagée (tsconfig.base.json)
- Package `@jo/shared` créé avec les types :
  - `JODocument`, `JOEdition`, `JOSection`
  - `Favorite` pour les favoris
  - `SearchFilters`, `PaginatedResponse`, `ApiResponse`

### 2026-02-23 - Backend API
- API Express créée (`apps/api`)
- Routes implémentées :
  - `GET /api/jo/today` - JO du jour
  - `GET /api/jo/date/:date` - JO d'une date
  - `GET /api/jo/document/:id` - Document par ID
  - `GET /api/jo/search` - Recherche
  - `GET /api/jo/sections` - Liste des sections
- ~~Service JOService avec scraping basique de Légifrance~~ Remplacé par API PISTE

### 2026-02-23 - Intégration API PISTE
- Création du client OAuth2 (`piste-client.ts`)
  - Authentification automatique
  - Refresh du token avant expiration
  - Retry sur erreur 401
- Réécriture de `jo-service.ts` pour utiliser l'API officielle
- **Flux correct identifié** (grâce à la doc DILA) :
  1. `/consult/lastNJo` avec `{ nbElement: N }` → JORFCONT
  2. Parser la structure pour extraire les JORFTEXT
  3. `/consult/jorf` pour le détail d'un texte
- **API fonctionnelle** : récupération des JO par date OK ✅

### 2026-02-23 - Frontend Web
- App React + Vite créée (`apps/web`)
- Tailwind CSS configuré avec couleurs République Française
- Pages créées :
  - `HomePage` - Affichage du JO avec navigation par date
  - `FavoritesPage` - Liste des favoris
  - `DocumentPage` - Détail d'un document
- Composants :
  - `Layout` - Header, navigation, footer
  - `DocumentCard` - Carte de document avec actions
- Hooks :
  - `useFavorites` - Gestion favoris (localStorage)
  - `useJO` - Appels API

### 2026-02-23 - Récupération du contenu complet des textes JORF
- **Problème** : L'endpoint `/consult/jorf` avec `textId` retournait erreur 500
- **Solution** : Utiliser `textCid` au lieu de `textId` dans le body de la requête
- **Résultat** : Contenu complet récupéré ✅ (visas, articles, signataires)
- Sources : [FAQ Légifrance](https://www.legifrance.gouv.fr/contenu/menu/pied-de-page/foire-aux-questions-api)

### 2026-02-23 - Intégration frontend du contenu complet
- Ajout d'un lien cliquable sur le titre dans `DocumentCard`
- Ajout d'un bouton "Lire" (icône œil) pour accéder au document
- Amélioration du formatage dans `DocumentPage` :
  - Articles mis en évidence (bleu, gras)
  - Sauts de ligne préservés
  - Signataires en italique
- **Résultat** : Affichage complet des décrets/lois ✅

## Prochaines étapes

1. [x] Initialiser le monorepo pnpm
2. [x] Créer la structure des dossiers
3. [x] Configurer TypeScript
4. [x] ~~Développer le scraper/parser du Journal Officiel~~ Intégrer l'API PISTE
5. [x] Créer l'API REST basique
6. [x] Développer le frontend web
7. [x] Intégrer l'API officielle PISTE (OAuth2)
8. [x] Tester l'intégration PISTE ✅ Fonctionnel !
9. [x] Tester le frontend web avec les vraies données ✅
10. [ ] Adapter pour React Native (mobile iOS)
11. [ ] Améliorer l'UI/UX
12. [ ] Ajouter la recherche et les filtres

## Commandes utiles

```bash
# Installer les dépendances
pnpm install

# Lancer l'API (port 3001)
pnpm dev:api

# Lancer le frontend web (port 3000)
pnpm dev:web

# Lancer les deux en parallèle
pnpm dev

# Build production
pnpm build
```
