// Re-export depuis shared/ — source de vérité unique partagée Main ↔ Renderer.
// Ce fichier évite les chemins relatifs profonds dans les composants Angular.

export type {
    StatutMembre, TypeAbonnement,
    Membre, Coach, Cours, Salle, Seance, Inscription, Abonnement,
    CreerMembreInput, CreerCoachInput, CreerCoursInput,
    CreerSalleInput, CreerSeanceInput, CreerAbonnementInput,
    CoursParCoach, Statistiques,
    ElectronAPI,
} from '../../../shared/gym';

// Déclare window.api pour qu'Angular voie le type ElectronAPI.
declare global {
    interface Window {
        api: import('../../../shared/gym').ElectronAPI;
    }
}
