# Schéma de la base de données — Gym Manager

Modèle relationnel (SQLite via Prisma). Diagramme entité-association ci-dessous (format Mermaid, rendu
automatiquement par GitHub — équivalent au schéma draw.io demandé).

```mermaid
erDiagram
    Coach ||--o{ Cours : "anime (1:N)"
    Cours ||--o{ Seance : "planifié en (1:N)"
    Salle ||--o{ Seance : "accueille (1:N)"
    Membre ||--o{ Abonnement : "souscrit (1:N)"
    Membre ||--o{ Inscription : "s'inscrit (1:N)"
    Seance ||--o{ Inscription : "reçoit (1:N)"

    Membre {
        int id PK
        string nom
        string prenom
        string email "UNIQUE"
        datetime dateInscription
        enum statut "ACTIF|SUSPENDU|RESILIE"
    }
    Coach {
        int id PK
        string nom
        string prenom
        string specialite
        datetime dateEmbauche
        float salaire
    }
    Cours {
        int id PK
        string titre
        string description "nullable"
        int dureeMinutes
        int capaciteMax
        int coachId FK
    }
    Salle {
        int id PK
        string nom
        int capacite
        string equipements "nullable"
    }
    Seance {
        int id PK
        datetime dateHeure
        int coursId FK
        int salleId FK
    }
    Inscription {
        int membreId PK,FK
        int seanceId PK,FK
        datetime dateInscription
        boolean presence
    }
    Abonnement {
        int id PK
        enum type "MENSUEL|TRIMESTRIEL|ANNUEL"
        float prix
        datetime dateDebut
        datetime dateFin
        int membreId FK
    }
```

## Relations et cardinalités

| Relation | Type | Clé étrangère | `onDelete` | Justification |
|----------|------|---------------|-----------|---------------|
| `Coach` → `Cours` | 1:N | `Cours.coachId` | **Restrict** | On refuse de supprimer un coach qui anime encore des cours. |
| `Cours` → `Seance` | 1:N | `Seance.coursId` | **Cascade** | Supprimer un cours supprime ses séances (elles n'ont plus de sens). |
| `Salle` → `Seance` | 1:N | `Seance.salleId` | **Restrict** | On refuse de supprimer une salle qui a encore des séances. |
| `Membre` ↔ `Seance` | **N:M** | via `Inscription` (`membreId`, `seanceId`) | **Cascade** (des 2 côtés) | Table de jonction **explicite** (PK composite) ; un membre ne peut s'inscrire qu'une fois à une séance. |
| `Membre` → `Abonnement` | 1:N | `Abonnement.membreId` | **Cascade** | Supprimer un membre purge son historique d'abonnements. |

## Notions de modélisation couvertes (annexe 5.2 des consignes)

- **7 modèles** distincts : `Membre`, `Coach`, `Cours`, `Salle`, `Seance`, `Inscription`, `Abonnement`.
- **Clé primaire** : `@id @default(autoincrement())` sur chaque table (PK **composite** pour
  `Inscription` via `@@id([membreId, seanceId])`).
- **Relation 1:N** : Coach→Cours, Cours→Seance, Salle→Seance, Membre→Abonnement.
- **Table de jonction N:M explicite** : `Inscription` (porte `presence` et `dateInscription`).
- **`onDelete`** : `Cascade` et `Restrict` (voir tableau).
- **JOIN / `include`** : utilisé dans les repositories (`cours` ⟶ coach, `seance` ⟶ cours+salle,
  `abonnement` ⟶ membre, statistiques).
- **Agrégat / comptage** : `count()` et `groupBy` dans `statistique.repository.ts` (affichés dans
  l'onglet Statistiques).
- **Champs optionnels** (nullable) : `Cours.description`, `Salle.equipements`.
- **Enums Prisma** : `StatutMembre`, `TypeAbonnement`.
