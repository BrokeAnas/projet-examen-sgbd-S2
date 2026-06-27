import { prisma } from './prisma.js';
import type { Statistiques } from '../../shared/gym.js';

// Combine plusieurs agrégats Prisma pour produire le tableau de bord.
export async function obtenirStatistiques(): Promise<Statistiques> {
    // SQL : SELECT COUNT(*) FROM Membre WHERE statut = 'ACTIF';
    const nombreMembresActifs = await prisma.membre.count({ where: { statut: 'ACTIF' } });

    // SQL : SELECT COUNT(*) FROM Membre;
    const nombreMembresTotal = await prisma.membre.count();

    // SQL : SELECT coachId, COUNT(*) FROM Cours GROUP BY coachId;
    const groupes = await prisma.cours.groupBy({
        by: ['coachId'],
        _count: { _all: true },
    });

    // SQL : SELECT * FROM Coach;
    const coachs = await prisma.coach.findMany();
    // .map sert à transformer chaque groupe en un objet contenant l'id du coach, son nom complet et le nombre de cours qu'il a.
    const coursParCoach = groupes.map((g) => {
        const c = coachs.find((x) => x.id === g.coachId);
        return {
            coachId: g.coachId,
            coachNom: c ? `${c.prenom} ${c.nom}` : 'Inconnu',
            nombreCours: g._count._all,
        };
    });

    // SQL : SELECT * FROM Seance WHERE dateHeure >= ? ORDER BY dateHeure ASC LIMIT 5
    //       + JOINs include : cours/coach/salle/inscriptions
    const prochainesSeances = await prisma.seance.findMany({
        where: { dateHeure: { gte: new Date() } },
        orderBy: { dateHeure: 'asc' },
        take: 5,
        include: {
            cours: { include: { coach: true } },
            salle: true,
            inscriptions: true,
        },
    });

    // Taux de remplissage moyen — calculé côté JS à partir des séances chargées.
    // SQL : SELECT * FROM Seance + JOIN cours + JOIN inscriptions
    const toutes = await prisma.seance.findMany({
        include: { cours: true, inscriptions: true },
    });
    // Le taux de remplissage d'une séance est (nombre d'inscriptions / capacité max du cours) * 100.
    // Le .map calcule le taux de remplissage de chaque séance, puis le .reduce calcule la moyenne de ces taux.
    // On arrondit à une décimale pour l'affichage.
    // Si aucune séance n'existe, le taux de remplissage moyen est 0 pour éviter une division par zéro.
    // Le .round((x) => x * 10) / 10 arrondit à une décimale. Par exemple, 66.6666 devient 666.666, qui est arrondi à 667, puis divisé par 10 pour donner 66.7.
    const taux = toutes.map((s) => (s.inscriptions.length / s.cours.capaciteMax) * 100);
    const tauxRemplissageMoyen = taux.length === 0
        ? 0
        : Math.round((taux.reduce((a, b) => a + b, 0) / taux.length) * 10) / 10;

    return {
        nombreMembresActifs,
        nombreMembresTotal,
        coursParCoach,
        prochainesSeances,
        tauxRemplissageMoyen,
    };
}
