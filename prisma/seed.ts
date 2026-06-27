import { PrismaClient, StatutMembre, TypeAbonnement } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    // Nettoyage dans l'ordre inverse des dépendances pour respecter les FK
    await prisma.inscription.deleteMany();
    await prisma.abonnement.deleteMany();
    await prisma.seance.deleteMany();
    await prisma.cours.deleteMany();
    await prisma.salle.deleteMany();
    await prisma.coach.deleteMany();
    await prisma.membre.deleteMany();

    // Coachs
    const coachs = await Promise.all([
        prisma.coach.create({ data: { nom: 'Dupont', prenom: 'Marie', specialite: 'Yoga', salaire: 2400 } }),
        prisma.coach.create({ data: { nom: 'Martin', prenom: 'Lucas', specialite: 'CrossFit', salaire: 2800 } }),
        prisma.coach.create({ data: { nom: 'Bernard', prenom: 'Sophie', specialite: 'Pilates', salaire: 2500 } }),
    ]);

    // Salles
    const salles = await Promise.all([
        prisma.salle.create({ data: { nom: 'Salle Zen', capacite: 20, equipements: 'Tapis, blocs, sangles' } }),
        prisma.salle.create({ data: { nom: 'Salle Iron', capacite: 30, equipements: 'Haltères, barres' } }),
        prisma.salle.create({ data: { nom: 'Salle Cardio', capacite: 25, equipements: null } }),
    ]);

    // Cours
    const cours = await Promise.all([
        prisma.cours.create({ data: { titre: 'Yoga débutant', description: 'Initiation aux postures.', dureeMinutes: 60, capaciteMax: 15, coachId: coachs[0].id } }),
        prisma.cours.create({ data: { titre: 'Yoga avancé', description: 'Postures complexes.', dureeMinutes: 75, capaciteMax: 12, coachId: coachs[0].id } }),
        prisma.cours.create({ data: { titre: 'CrossFit WOD', description: 'Workout intensif.', dureeMinutes: 60, capaciteMax: 20, coachId: coachs[1].id } }),
        prisma.cours.create({ data: { titre: 'Pilates équilibre', description: null, dureeMinutes: 50, capaciteMax: 15, coachId: coachs[2].id } }),
        prisma.cours.create({ data: { titre: 'CrossFit débutant', description: 'Découverte.', dureeMinutes: 45, capaciteMax: 18, coachId: coachs[1].id } }),
    ]);

    // Membres (statuts variés pour avoir des SUSPENDU à activer)
    const prenoms = ['Alice', 'Karim', 'Léa', 'Mehdi', 'Chloé', 'Yanis', 'Emma', 'Hugo', 'Sara', 'Noah'];
    const noms = ['Durand', 'Benali', 'Petit', 'Hassan', 'Roux', 'Aoun', 'Fournier', 'Garcia', 'Cherif', 'Lemoine'];
    const statuts: StatutMembre[] = ['ACTIF', 'ACTIF', 'ACTIF', 'ACTIF', 'ACTIF', 'ACTIF', 'ACTIF', 'SUSPENDU', 'SUSPENDU', 'RESILIE'];

    const membres = [];
    for (let i = 0; i < 10; i++) {
        const m = await prisma.membre.create({
            data: {
                nom: noms[i],
                prenom: prenoms[i],
                email: `${prenoms[i].toLowerCase()}.${noms[i].toLowerCase()}@gym.local`,
                statut: statuts[i],
            },
        });
        membres.push(m);
    }

    // Séances (8 dans les jours qui viennent)
    const maintenant = new Date();
    const seances = [];
    for (let i = 0; i < 8; i++) {
        const date = new Date(maintenant);
        date.setDate(date.getDate() + i + 1);
        date.setHours(18, 0, 0, 0);
        const s = await prisma.seance.create({
            data: { dateHeure: date, coursId: cours[i % cours.length].id, salleId: salles[i % salles.length].id },
        });
        seances.push(s);
    }

    // Inscriptions (15 — un membre sur deux par séance)
    let nbInscriptions = 0;
    for (let m = 0; m < membres.length && nbInscriptions < 15; m++) {
        for (let s = 0; s < seances.length && nbInscriptions < 15; s++) {
            if ((m + s) % 2 === 0) {
                await prisma.inscription.create({
                    data: {
                        membreId: membres[m].id,
                        seanceId: seances[s].id,
                        presence: Math.random() > 0.5,
                    },
                });
                nbInscriptions++;
            }
        }
    }

    // Abonnements
    const types: TypeAbonnement[] = ['MENSUEL', 'TRIMESTRIEL', 'ANNUEL'];
    const prixParType: Record<TypeAbonnement, number> = { MENSUEL: 49.9, TRIMESTRIEL: 129, ANNUEL: 449 };
    const moisParType: Record<TypeAbonnement, number> = { MENSUEL: 1, TRIMESTRIEL: 3, ANNUEL: 12 };
    for (let i = 0; i < 10; i++) {
        const type = types[i % types.length];
        const debut = new Date();
        debut.setMonth(debut.getMonth() - (i % 4));
        const fin = new Date(debut);
        fin.setMonth(fin.getMonth() + moisParType[type]);
        await prisma.abonnement.create({
            data: { type, prix: prixParType[type], dateDebut: debut, dateFin: fin, membreId: membres[i].id },
        });
    }

    console.log('Seed terminé.');
}

main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(async () => { await prisma.$disconnect(); });
