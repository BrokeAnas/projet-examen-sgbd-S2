import { prisma } from './prisma.js';
import type { Seance, CreerSeanceInput } from '../../shared/gym.js';

// SQL :
//   SELECT * FROM Seance ORDER BY dateHeure DESC;
//   SELECT * FROM Cours WHERE id IN (...);
//   SELECT * FROM Coach WHERE id IN (...);
//   SELECT * FROM Salle WHERE id IN (...);
//   SELECT * FROM Inscription WHERE seanceId IN (...);
export async function listerSeances(): Promise<Seance[]> {
    return prisma.seance.findMany({
        orderBy: { dateHeure: 'desc' },
        include: {
            cours: { include: { coach: true } },
            salle: true,
            inscriptions: true,
        },
    });
}

// SQL : INSERT INTO Seance (dateHeure, coursId, salleId) VALUES (?, ?, ?);
export async function ajouterSeance(data: CreerSeanceInput): Promise<Seance> {
    return prisma.seance.create({
        data: {
            dateHeure: new Date(data.dateHeure),
            coursId: data.coursId,
            salleId: data.salleId,
        },
    });
}

// SQL : DELETE FROM Seance WHERE id = ?;
// Cascade : ses inscriptions sont supprimées automatiquement.
export async function supprimerSeance(id: number): Promise<void> {
    await prisma.seance.delete({ where: { id } });
}
