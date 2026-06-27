import { prisma } from './prisma.js';
import type { Membre, CreerMembreInput } from '../../shared/gym.js';

// SQL : SELECT * FROM Membre ORDER BY nom ASC, prenom ASC;
export async function listerMembres(): Promise<Membre[]> {
    return prisma.membre.findMany({
        orderBy: [{ nom: 'asc' }, { prenom: 'asc' }],
    });
}

// SQL : INSERT INTO Membre (nom, prenom, email, statut, dateInscription) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP);
export async function ajouterMembre(data: CreerMembreInput): Promise<Membre> {
    return prisma.membre.create({ data });
}

// SQL : UPDATE Membre SET nom = ?, prenom = ?, email = ?, statut = ? WHERE id = ?;
export async function modifierMembre(id: number, data: CreerMembreInput): Promise<Membre> {
    return prisma.membre.update({ where: { id }, data });
}

// SQL : DELETE FROM Membre WHERE id = ?;
// Cascade automatique sur Inscription et Abonnement (cf. schema.prisma).
export async function supprimerMembre(id: number): Promise<void> {
    await prisma.membre.delete({ where: { id } });
}

// SQL équivalent :
//   BEGIN TRANSACTION;
//     UPDATE Membre SET statut = 'ACTIF' WHERE statut = 'SUSPENDU';
//     SELECT * FROM Membre ORDER BY nom ASC, prenom ASC;
//   COMMIT;
export async function activerSuspendus(): Promise<Membre[]> {
    return prisma.$transaction(async (tx) => {
        await tx.membre.updateMany({
            where: { statut: 'SUSPENDU' },
            data: { statut: 'ACTIF' },
        });
        return tx.membre.findMany({
            orderBy: [{ nom: 'asc' }, { prenom: 'asc' }],
        });
    });
}
