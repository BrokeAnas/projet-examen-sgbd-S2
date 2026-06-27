export type StatutMembre = 'ACTIF' | 'SUSPENDU' | 'RESILIE';
export type TypeAbonnement = 'MENSUEL' | 'TRIMESTRIEL' | 'ANNUEL';

// ─── Modèles principaux ───────────────────────────────────────────

export interface Membre {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    dateInscription: Date;
    statut: StatutMembre;
}

export interface Coach {
    id: number;
    nom: string;
    prenom: string;
    specialite: string;
    dateEmbauche: Date;
    salaire: number;
}

export interface Cours {
    id: number;
    titre: string;
    description: string | null;
    dureeMinutes: number;
    capaciteMax: number;
    coachId: number;
    coach?: Coach;
    seances?: Seance[];
}

export interface Salle {
    id: number;
    nom: string;
    capacite: number;
    equipements: string | null;
}

export interface Seance {
    id: number;
    dateHeure: Date;
    coursId: number;
    salleId: number;
    cours?: Cours;
    salle?: Salle;
    inscriptions?: Inscription[];
}

export interface Inscription {
    membreId: number;
    seanceId: number;
    dateInscription: Date;
    presence: boolean;
    membre?: Membre;
    seance?: Seance;
}

export interface Abonnement {
    id: number;
    type: TypeAbonnement;
    prix: number;
    dateDebut: Date;
    dateFin: Date;
    membreId: number;
    membre?: Membre;
}

// ─── Inputs des opérations de création/édition ───────────────────
// Servent directement de type aux paramètres des handlers IPC

export interface CreerMembreInput {
    nom: string;
    prenom: string;
    email: string;
    statut: StatutMembre;
}

export interface CreerCoachInput {
    nom: string;
    prenom: string;
    specialite: string;
    salaire: number;
}

export interface CreerCoursInput {
    titre: string;
    description: string | null;
    dureeMinutes: number;
    capaciteMax: number;
    coachId: number;
}

export interface CreerSalleInput {
    nom: string;
    capacite: number;
    equipements: string | null;
}

export interface CreerSeanceInput {
    dateHeure: string; // ISO — converti en Date côté repo
    coursId: number;
    salleId: number;
}

export interface CreerAbonnementInput {
    type: TypeAbonnement;
    prix: number;
    dateDebut: string;
    dateFin: string;
    membreId: number;
}

// ─── Données dérivées ─────────────────────────────────────────────

export interface CoursParCoach {
    coachId: number;
    coachNom: string;
    nombreCours: number;
}

export interface Statistiques {
    nombreMembresActifs: number;
    nombreMembresTotal: number;
    coursParCoach: CoursParCoach[];
    prochainesSeances: Seance[];
    tauxRemplissageMoyen: number;
}

// ─── L'API exposée par le preload sur window.api ──────────────────

export interface ElectronAPI {
    // Membres
    listerMembres: () => Promise<Membre[]>;
    ajouterMembre: (data: CreerMembreInput) => Promise<Membre>;
    modifierMembre: (id: number, data: CreerMembreInput) => Promise<Membre>;
    supprimerMembre: (id: number) => Promise<void>;
    activerSuspendus: () => Promise<Membre[]>; // ← transaction : passe tous les SUSPENDU à ACTIF

    // Coachs
    listerCoachs: () => Promise<Coach[]>;
    ajouterCoach: (data: CreerCoachInput) => Promise<Coach>;
    modifierCoach: (id: number, data: CreerCoachInput) => Promise<Coach>;
    supprimerCoach: (id: number) => Promise<void>;

    // Cours
    listerCours: () => Promise<Cours[]>;
    ajouterCours: (data: CreerCoursInput) => Promise<Cours>;
    supprimerCours: (id: number) => Promise<void>;

    // Salles
    listerSalles: () => Promise<Salle[]>;
    ajouterSalle: (data: CreerSalleInput) => Promise<Salle>;
    modifierSalle: (id: number, data: CreerSalleInput) => Promise<Salle>;
    supprimerSalle: (id: number) => Promise<void>;

    // Séances
    listerSeances: () => Promise<Seance[]>;
    ajouterSeance: (data: CreerSeanceInput) => Promise<Seance>;
    supprimerSeance: (id: number) => Promise<void>;

    // Inscriptions (table de jonction N:M)
    inscrire: (membreId: number, seanceId: number) => Promise<Inscription>;
    desinscrire: (membreId: number, seanceId: number) => Promise<void>;
    marquerPresence: (membreId: number, seanceId: number, presence: boolean) => Promise<Inscription>;
    basculerPresenceSeance: (seanceId: number) => Promise<Inscription[]>; // ← transaction

    // Abonnements
    listerAbonnements: () => Promise<Abonnement[]>;
    ajouterAbonnement: (data: CreerAbonnementInput) => Promise<Abonnement>;
    supprimerAbonnement: (id: number) => Promise<void>;

    // Statistiques
    obtenirStatistiques: () => Promise<Statistiques>;
}
