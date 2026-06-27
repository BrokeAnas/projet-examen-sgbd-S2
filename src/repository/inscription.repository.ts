import { prisma } from './prisma.js';
import type { Inscription } from '../../shared/gym.js';

// SQL : INSERT INTO Inscription (membreId, seanceId, presence, dateInscription) VALUES (?, ?, 0, CURRENT_TIMESTAMP);
// La PK composite (membreId, seanceId) interdit le doublon.
export async function inscrire(membreId: number, seanceId: number): Promise<Inscription> {
    return prisma.inscription.create({
        data: { membreId, seanceId, presence: false },
    });
}

// SQL : DELETE FROM Inscription WHERE membreId = ? AND seanceId = ?;
export async function desinscrire(membreId: number, seanceId: number): Promise<void> {
    await prisma.inscription.delete({
        where: { membreId_seanceId: { membreId, seanceId } },
    });
}

// SQL : UPDATE Inscription SET presence = ? WHERE membreId = ? AND seanceId = ?;
// Le where utilise la PK composite via le nom auto-généré membreId_seanceId.
export async function marquerPresence(
    membreId: number,
    seanceId: number,
    presence: boolean,
): Promise<Inscription> {
    return prisma.inscription.update({
        where: { membreId_seanceId: { membreId, seanceId } },
        data: { presence },
    });
}

//Soit toutes les présences sont mises à jour, soit aucune.
// SQL : SELECT * FROM inscription WHERE seance_id = ?;
export async function basculerPresenceSeance(seanceId: number): Promise<Inscription[]> {
    return prisma.$transaction(async (tx) => {
        const inscriptions = await tx.inscription.findMany({ where: { seanceId } });

        const misesAJour: Inscription[] = [];
        for (const ins of inscriptions) {
            //SQL : UPDATE inscription SET presence = NOT presence WHERE membre_id = ? AND seance_id = ?;
            const maj = await tx.inscription.update({
                where: { membreId_seanceId: { membreId: ins.membreId, seanceId: ins.seanceId } },
                data: { presence: !ins.presence }, // inverse l'état actuel
            });
            misesAJour.push(maj);
        }
        return misesAJour;
    });
}
