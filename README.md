# Gym Manager — Gestion d'une salle de sport

Application **desktop** de gestion d'une salle de sport : membres, coachs, cours, salles, séances,
inscriptions, abonnements et tableau de bord statistique.

- **Desktop** : Electron 33 (process principal en TypeScript)
- **Interface** : Angular 19 (standalone components) — le « renderer »
- **Base de données** : SQLite via l'ORM **Prisma 6**
- **Langage** : TypeScript strict de bout en bout
- **Communication** : IPC sécurisé Electron (`contextBridge` + `preload`), aucune requête SQL côté UI

---

## Fonctionnalités

- **Membres** : CRUD complet, statut (`ACTIF` / `SUSPENDU` / `RESILIE`).
- **Coachs** : CRUD, spécialité, salaire, date d'embauche.
- **Cours** : CRUD, rattachés à un coach (durée, capacité max).
- **Salles** : CRUD, capacité et équipements.
- **Séances** : planification d'un cours dans une salle à une date/heure.
- **Inscriptions** (table de jonction N:M) : inscrire / désinscrire un membre à une séance,
  marquer la présence individuelle, et **basculer la présence de toute une séance en une transaction**.
- **Abonnements** : `MENSUEL` / `TRIMESTRIEL` / `ANNUEL` liés à un membre.
- **Statistiques** : nombre de membres actifs/total, nombre de cours par coach, prochaines séances,
  taux de remplissage moyen.

---

## Architecture

L'application suit le modèle classique d'Electron : un **process principal** (Node.js, accès base de
données) et un **renderer** (Angular, interface), qui communiquent **uniquement** via un canal IPC
sécurisé.

```
┌────────────────────────────────────────────────────────────────────────┐
│  RENDERER (Angular 19)  —  renderer/app/                                 │
│  Composants  ─►  Services Angular  ─►  window.api.xxx()                  │
└───────────────────────────────────┬────────────────────────────────────┘
                                     │  IPC (contextBridge)
┌───────────────────────────────────▼────────────────────────────────────┐
│  PRELOAD  —  src/preload.ts                                              │
│  Expose window.api (typé ElectronAPI) → ipcRenderer.invoke('canal', …)  │
└───────────────────────────────────┬────────────────────────────────────┘
                                     │  ipcMain.handle('canal', …)
┌───────────────────────────────────▼────────────────────────────────────┐
│  MAIN PROCESS  —  src/main.ts                                            │
│  Handlers IPC  ─►  Repositories  ─►  Prisma Client  ─►  SQLite           │
│                    src/repository/*.ts            prisma/gym.db          │
└──────────────────────────────────────────────────────────────────────────┘

        shared/gym.ts  =  types partagés (modèles + interface ElectronAPI)
        importés à la fois par le Main, le Preload et le Renderer
```

## Modèle de données (Prisma / SQLite)

Défini dans [`prisma/schema.prisma`](prisma/schema.prisma).
**Schéma visuel des tables et relations** : voir [`SCHEMA_BDD.md`](SCHEMA_BDD.md) (diagramme ER).

| Entité        | Description | Relations |
|---------------|-------------|-----------|
| `Membre`      | adhérent (statut, e-mail unique) | 1‑N `Abonnement`, N‑M `Seance` via `Inscription` |
| `Coach`       | entraîneur (spécialité, salaire) | 1‑N `Cours` |
| `Cours`       | cours animé par un coach | N‑1 `Coach`, 1‑N `Seance` |
| `Salle`       | salle (capacité, équipements) | 1‑N `Seance` |
| `Seance`      | un cours planifié dans une salle | N‑1 `Cours`, N‑1 `Salle`, N‑M `Membre` |
| `Inscription` | **jonction N:M explicite** `Membre`↔`Seance` (PK composite, `presence`, `dateInscription`) | — |
| `Abonnement`  | abonnement d'un membre (type, prix, dates) | N‑1 `Membre` |

**Comportements de suppression (clés étrangères)** — choisis explicitement :
- `onDelete: Cascade` : supprimer un `Cours` supprime ses `Seance` ; supprimer un `Membre` supprime ses
  `Abonnement` et ses `Inscription` ; supprimer une `Seance` supprime ses `Inscription`.
- `onDelete: Restrict` : interdit de supprimer un `Coach` qui anime encore des cours, ou une `Salle` qui
  a encore des séances.

> La table de jonction est **explicite** (et non implicite) car on veut y stocker des données propres à
> la relation (`presence`, `dateInscription`). La **clé primaire composite `(membreId, seanceId)`**
> empêche un membre de s'inscrire deux fois à la même séance.

---

## Prérequis

- **Node.js 20+**
- **npm**
- (Angular CLI est fourni en dépendance du sous-projet `renderer/app`, pas besoin de l'installer
  globalement.)

---

## Installation

```bash
# 1) À la racine du projet : dépendances du process principal (Electron, Prisma)
npm install

# 2) Dépendances de l'interface Angular
cd renderer/app && npm install && cd ../..

# 3) Configurer la base : le fichier .env doit contenir l'URL SQLite, p. ex.
#    DATABASE_URL="file:./gym.db"      (chemin résolu par rapport à prisma/, donne prisma/gym.db)

# 4) Générer le client Prisma puis créer la base et les tables
npm run prisma:generate
npm run prisma:migrate

# 5) (Optionnel) Remplir la base avec des données de démonstration
npm run seed
```

> La base SQLite est le fichier `prisma/gym.db`. Au démarrage, `src/main.ts` force
> `DATABASE_URL` vers ce fichier (chemin absolu) ; les commandes Prisma en ligne de commande
> (`migrate`, `generate`, `seed`) lisent l'URL depuis `.env`. Garde les deux cohérents (→ `prisma/gym.db`).

---

## Lancement

```bash
# Build complet (TypeScript du main + build Angular) puis lancement d'Electron
npm start
```

Le `npm start` enchaîne :
1. `build:electron` → compile `src/` et `shared/` vers `dist/` (via `tsc`),
2. `build:angular` → compile l'UI Angular vers `renderer/app/dist/app/browser/`,
3. `electron .` → ouvre la fenêtre, qui charge le `index.html` Angular compilé.

> **Développement** : après un premier `npm run build`, tu peux relancer rapidement la fenêtre avec
> `npm run start:dev` (lance Electron sans tout recompiler). Recompile (`npm run build:angular` /
> `npm run build:electron`) après une modification du renderer / du main.

---

## Scripts npm (racine)

| Script | Rôle |
|--------|------|
| `npm run build:electron` | compile le process principal + les types partagés (`tsc` → `dist/`) |
| `npm run build:angular`  | compile l'interface Angular (`renderer/app/dist/`) |
| `npm run build`          | les deux builds ci-dessus |
| `npm start`              | build complet **puis** lance Electron |
| `npm run start:dev`      | lance Electron sans rebuild (nécessite un build préalable) |
| `npm run prisma:generate`| génère le client Prisma à partir du schéma |
| `npm run prisma:migrate` | crée/migre la base SQLite (`migrate dev --name init`) |
| `npm run seed`           | insère les données de démonstration (`prisma/seed.ts` via `tsx`) |

---

## Structure du projet

```
Projet Final V3 Main/
├── package.json              ← scripts + dépendances (Electron, Prisma)
├── tsconfig.json             ← compile src/ et shared/ vers dist/ (exclut renderer/)
├── .env                      ← DATABASE_URL (SQLite)   [non versionné]
├── prisma/
│   ├── schema.prisma         ← modèle de données (7 modèles, 2 enums, FK)
│   ├── seed.ts               ← données de démonstration
│   └── gym.db                ← base SQLite générée      [non versionné]
├── shared/
│   └── gym.ts                ← types partagés Main ⇄ Renderer + interface ElectronAPI
├── src/                      ← PROCESS PRINCIPAL (Electron + Node)
│   ├── main.ts               ← fenêtre, cycle de vie, handlers IPC (ipcMain.handle)
│   ├── preload.ts            ← expose window.api via contextBridge
│   └── repository/           ← accès données Prisma (1 fichier par entité)
│       ├── prisma.ts         ← client Prisma + fermeture propre
│       ├── membre.repository.ts
│       ├── coach.repository.ts
│       ├── cours.repository.ts
│       ├── salle.repository.ts
│       ├── seance.repository.ts
│       ├── inscription.repository.ts   ← inscriptions + transaction présence
│       ├── abonnement.repository.ts
│       └── statistique.repository.ts
└── renderer/
    └── app/                  ← INTERFACE Angular 19 (standalone)
        ├── src/app/
        │   ├── app.ts / app.routes.ts / app.config.ts / app.html
        │   ├── component/    ← membres, coachs, cours, salles, seances,
        │   │                    abonnements, statistiques, membre-form, ligne-membre
        │   └── services/     ← un service par domaine + electron.service.ts
        └── types/electron.d.ts  ← typage de window.api (depuis shared/gym.ts)
```

---

## Sécurité & bonnes pratiques

- **Isolation du contexte** : le renderer ne touche jamais directement à Node, au système de fichiers
  ni à la base. Il passe par `window.api`, lui-même restreint aux canaux IPC déclarés.
- **Typage strict partagé** : `shared/gym.ts` garantit que le main, le preload et le renderer parlent
  exactement le même langage (mêmes modèles, même signature d'API).
- **Intégrité référentielle** : assurée par la base via les clés étrangères (`Cascade` / `Restrict`)
  plutôt que par du code applicatif.
- **Fermeture propre de la base** : `app.on('before-quit')` appelle `closeDb()` pour libérer la
  connexion Prisma à la fermeture.

---

## Dépannage

- **La fenêtre est blanche / « index.html introuvable »** : l'interface Angular n'a pas été compilée.
  Lance `npm run build:angular` (ou `npm run build`) avant `npm run start:dev`.
- **Erreur Prisma « Environment variable not found: DATABASE_URL »** : vérifie que `.env` existe et
  contient `DATABASE_URL` pointant vers `prisma/gym.db`.
- **Tables manquantes** : exécute `npm run prisma:migrate` (puis `npm run seed` pour des données).
- **Changement du schéma** : après modification de `prisma/schema.prisma`, relance
  `npm run prisma:migrate` puis `npm run prisma:generate`.
