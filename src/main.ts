import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';

// DATABASE_URL absolue, doit être définie AVANT l'import de PrismaClient.
process.env['DATABASE_URL'] = 'file:' + path.join(__dirname, '..', '..', 'prisma', 'gym.db');

import { closeDb } from './repository/prisma.js';
import * as membres from './repository/membre.repository.js';
import * as coachs from './repository/coach.repository.js';
import * as cours from './repository/cours.repository.js';
import * as salles from './repository/salle.repository.js';
import * as seances from './repository/seance.repository.js';
import * as inscriptions from './repository/inscription.repository.js';
import * as abonnements from './repository/abonnement.repository.js';
import * as stats from './repository/statistique.repository.js';

import type {
    CreerMembreInput, CreerCoachInput, CreerCoursInput,
    CreerSalleInput, CreerSeanceInput, CreerAbonnementInput,
} from '../shared/gym.js';

// ─── FENÊTRE PRINCIPALE ───────────────────────────────────────
function createWindow(): void {
    const win = new BrowserWindow({
        width: 1280,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    // Charge le fichier HTML de l'application Angular compilée.
    win.loadFile(
        path.join(__dirname, '..', '..', 'renderer', 'app', 'dist', 'app', 'browser', 'index.html'),
    );
}

// ─── CYCLE DE VIE DE L'APPLICATION ─────────────────────────────
app.whenReady().then(createWindow);

// Ferme la base de données proprement avant de quitter l'application.
app.on('before-quit', async () => {
    await closeDb();
});

// ─── IPC ───────────────────────────────────────────────────────
// Chaque handler est typé explicitement (paramètres + retour).
// Si Prisma lève une erreur, la Promise rejette et le renderer la gère.

// Membres
ipcMain.handle('lister-membres', () => membres.listerMembres());
ipcMain.handle('ajouter-membre', (_e, data: CreerMembreInput) => membres.ajouterMembre(data));
ipcMain.handle('modifier-membre', (_e, id: number, data: CreerMembreInput) => membres.modifierMembre(id, data));
ipcMain.handle('supprimer-membre', (_e, id: number) => membres.supprimerMembre(id));
ipcMain.handle('activer-suspendus', () => membres.activerSuspendus());

// Coachs
ipcMain.handle('lister-coachs', () => coachs.listerCoachs());
ipcMain.handle('ajouter-coach', (_e, data: CreerCoachInput) => coachs.ajouterCoach(data));
ipcMain.handle('modifier-coach', (_e, id: number, data: CreerCoachInput) => coachs.modifierCoach(id, data));
ipcMain.handle('supprimer-coach', (_e, id: number) => coachs.supprimerCoach(id));

// Cours
ipcMain.handle('lister-cours', () => cours.listerCours());
ipcMain.handle('ajouter-cours', (_e, data: CreerCoursInput) => cours.ajouterCours(data));
ipcMain.handle('supprimer-cours', (_e, id: number) => cours.supprimerCours(id));

// Salles
ipcMain.handle('lister-salles', () => salles.listerSalles());
ipcMain.handle('ajouter-salle', (_e, data: CreerSalleInput) => salles.ajouterSalle(data));
ipcMain.handle('modifier-salle', (_e, id: number, data: CreerSalleInput) => salles.modifierSalle(id, data));
ipcMain.handle('supprimer-salle', (_e, id: number) => salles.supprimerSalle(id));

// Séances
ipcMain.handle('lister-seances', () => seances.listerSeances());
ipcMain.handle('ajouter-seance', (_e, data: CreerSeanceInput) => seances.ajouterSeance(data));
ipcMain.handle('supprimer-seance', (_e, id: number) => seances.supprimerSeance(id));

// Inscriptions
ipcMain.handle('inscrire', (_e, membreId: number, seanceId: number) =>
    inscriptions.inscrire(membreId, seanceId));
ipcMain.handle('desinscrire', (_e, membreId: number, seanceId: number) =>
    inscriptions.desinscrire(membreId, seanceId));
ipcMain.handle('marquer-presence', (_e, membreId: number, seanceId: number, presence: boolean) =>
    inscriptions.marquerPresence(membreId, seanceId, presence));
ipcMain.handle('basculer-presence-seance', (_e, seanceId: number) =>
    inscriptions.basculerPresenceSeance(seanceId));

// Abonnements
ipcMain.handle('lister-abonnements', () => abonnements.listerAbonnements());
ipcMain.handle('ajouter-abonnement', (_e, data: CreerAbonnementInput) => abonnements.ajouterAbonnement(data));
ipcMain.handle('supprimer-abonnement', (_e, id: number) => abonnements.supprimerAbonnement(id));

// Statistiques
ipcMain.handle('obtenir-statistiques', () => stats.obtenirStatistiques());
