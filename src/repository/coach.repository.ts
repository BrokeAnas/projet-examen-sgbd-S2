import { prisma } from './prisma.js';
import type { Coach, CreerCoachInput } from '../../shared/gym.js';

// SQL : SELECT * FROM Coach ORDER BY nom ASC;
export async function listerCoachs(): Promise<Coach[]> {
    return prisma.coach.findMany({ orderBy: { nom: 'asc' } });
}

// SQL : INSERT INTO Coach (nom, prenom, specialite, salaire, dateEmbauche) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP);
export async function ajouterCoach(data: CreerCoachInput): Promise<Coach> {
    return prisma.coach.create({ data });
}

// SQL : UPDATE Coach SET nom = ?, prenom = ?, specialite = ?, salaire = ? WHERE id = ?;
export async function modifierCoach(id: number, data: CreerCoachInput): Promise<Coach> {
    return prisma.coach.update({ where: { id }, data });
}

// SQL : DELETE FROM Coach WHERE id = ?;
// Bloque (Restrict) si le coach anime encore des cours.
export async function supprimerCoach(id: number): Promise<void> {
    await prisma.coach.delete({ where: { id } });
}
