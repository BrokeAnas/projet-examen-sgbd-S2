import { prisma } from './prisma.js';
import type { Cours, CreerCoursInput } from '../../shared/gym.js';

// SQL :
//   SELECT * FROM Cours ORDER BY titre ASC;
//   SELECT * FROM Coach WHERE id IN (...coachIds...);   -- via include: { coach }
export async function listerCours(): Promise<Cours[]> {
    return prisma.cours.findMany({
        include: { coach: true },
        orderBy: { titre: 'asc' },
    });
}

// SQL : INSERT INTO Cours (titre, description, dureeMinutes, capaciteMax, coachId) VALUES (?, ?, ?, ?, ?);
export async function ajouterCours(data: CreerCoursInput): Promise<Cours> {
    return prisma.cours.create({ data });
}

// SQL : DELETE FROM Cours WHERE id = ?;
// Cascade : ses séances disparaissent automatiquement.
export async function supprimerCours(id: number): Promise<void> {
    await prisma.cours.delete({ where: { id } });
}
