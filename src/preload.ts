import { contextBridge, ipcRenderer } from 'electron';
import type { ElectronAPI } from '../shared/gym.js';

const api: ElectronAPI = {
    // Membres
    listerMembres: () => ipcRenderer.invoke('lister-membres'),
    ajouterMembre: (data) => ipcRenderer.invoke('ajouter-membre', data),
    modifierMembre: (id, data) => ipcRenderer.invoke('modifier-membre', id, data),
    supprimerMembre: (id) => ipcRenderer.invoke('supprimer-membre', id),
    activerSuspendus: () => ipcRenderer.invoke('activer-suspendus'),

    // Coachs
    listerCoachs: () => ipcRenderer.invoke('lister-coachs'),
    ajouterCoach: (data) => ipcRenderer.invoke('ajouter-coach', data),
    modifierCoach: (id, data) => ipcRenderer.invoke('modifier-coach', id, data),
    supprimerCoach: (id) => ipcRenderer.invoke('supprimer-coach', id),

    // Cours
    listerCours: () => ipcRenderer.invoke('lister-cours'),
    ajouterCours: (data) => ipcRenderer.invoke('ajouter-cours', data),
    supprimerCours: (id) => ipcRenderer.invoke('supprimer-cours', id),

    // Salles
    listerSalles: () => ipcRenderer.invoke('lister-salles'),
    ajouterSalle: (data) => ipcRenderer.invoke('ajouter-salle', data),
    modifierSalle: (id, data) => ipcRenderer.invoke('modifier-salle', id, data),
    supprimerSalle: (id) => ipcRenderer.invoke('supprimer-salle', id),

    // Séances
    listerSeances: () => ipcRenderer.invoke('lister-seances'),
    ajouterSeance: (data) => ipcRenderer.invoke('ajouter-seance', data),
    supprimerSeance: (id) => ipcRenderer.invoke('supprimer-seance', id),

    // Inscriptions
    inscrire: (membreId, seanceId) => ipcRenderer.invoke('inscrire', membreId, seanceId),
    desinscrire: (membreId, seanceId) => ipcRenderer.invoke('desinscrire', membreId, seanceId),
    marquerPresence: (membreId, seanceId, presence) =>
        ipcRenderer.invoke('marquer-presence', membreId, seanceId, presence),
    basculerPresenceSeance: (seanceId) => ipcRenderer.invoke('basculer-presence-seance', seanceId),

    // Abonnements
    listerAbonnements: () => ipcRenderer.invoke('lister-abonnements'),
    ajouterAbonnement: (data) => ipcRenderer.invoke('ajouter-abonnement', data),
    supprimerAbonnement: (id) => ipcRenderer.invoke('supprimer-abonnement', id),

    // Statistiques
    obtenirStatistiques: () => ipcRenderer.invoke('obtenir-statistiques'),
};

// Expose l'API définie ci-dessus dans le contexte global du processus de rendu (renderer) sous le nom "window.api".
// Cela permet au code du front-end d'accéder à ces méthodes via "window.api.listerMembres()", "window.api.ajouterMembre(data)", etc.
// En utilisant "contextBridge.exposeInMainWorld", nous nous assurons que seules les méthodes définies dans l'API sont accessibles depuis le front-end,
// ce qui améliore la sécurité en limitant l'accès direct au module "ipcRenderer" d'Electron.
// En résumé, ce code crée une interface sécurisée pour que le front-end puisse communiquer avec le processus principal d'Electron en utilisant des méthodes spécifiques définies dans l'API, tout en protégeant l'accès direct à "ipcRenderer".
contextBridge.exposeInMainWorld('api', api);
