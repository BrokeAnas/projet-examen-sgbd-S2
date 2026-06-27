import { PrismaClient } from '@prisma/client';

// Instance unique de PrismaClient partagée par tous les repositories.
// Évite d'ouvrir plusieurs pools de connexions à SQLite.
export const prisma = new PrismaClient();

// Ferme la connexion à la base de données. À appeler avant de quitter l'application.
export async function closeDb(): Promise<void> {
    await prisma.$disconnect();
}
