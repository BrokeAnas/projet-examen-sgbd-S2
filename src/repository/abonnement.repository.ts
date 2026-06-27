import { prisma } from './prisma.js';
import type { Abonnement, CreerAbonnementInput } from '../../shared/gym.js';

// SQL :
//   SELECT * FROM Abonnement ORDER BY dateDebut DESC;
//   SELECT * FROM Membre WHERE id IN (...);
export async function listerAbonnements(): Promise<Abonnement[]> {
    return prisma.abonnement.findMany({
        include: { membre: true },
        orderBy: { dateDebut: 'desc' },
    });
}

// SQL : INSERT INTO Abonnement (type, prix, dateDebut, dateFin, membreId) VALUES (?, ?, ?, ?, ?);
export async function ajouterAbonnement(data: CreerAbonnementInput): Promise<Abonnement> {
    // Convertir les dates de début et de fin en objets Date avant de les insérer dans la base de données.
    return prisma.abonnement.create({
        data: {
            type: data.type,
            prix: data.prix,
            dateDebut: new Date(data.dateDebut),
            dateFin: new Date(data.dateFin),
            membreId: data.membreId,
        },
    });
}
// SQL : DELETE FROM Abonnement WHERE id = ?;
export async function supprimerAbonnement(id: number): Promise<void> {
    await prisma.abonnement.delete({ where: { id } });
}
