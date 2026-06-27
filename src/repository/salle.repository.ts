import { prisma } from './prisma.js';
import type { Salle, CreerSalleInput } from '../../shared/gym.js';

// SQL : SELECT * FROM Salle ORDER BY nom ASC;
export async function listerSalles(): Promise<Salle[]> {
    return prisma.salle.findMany({ orderBy: { nom: 'asc' } });
}

// SQL : INSERT INTO Salle (nom, capacite, equipements) VALUES (?, ?, ?);
export async function ajouterSalle(data: CreerSalleInput): Promise<Salle> {
    return prisma.salle.create({ data });
}

// SQL : UPDATE Salle SET nom = ?, capacite = ?, equipements = ? WHERE id = ?;
export async function modifierSalle(id: number, data: CreerSalleInput): Promise<Salle> {
    return prisma.salle.update({ where: { id }, data });
}

// SQL : DELETE FROM Salle WHERE id = ?;
// Bloque (Restrict) si la salle accueille encore des séances.
export async function supprimerSalle(id: number): Promise<void> {
    await prisma.salle.delete({ where: { id } });
}
