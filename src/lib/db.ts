import { PrismaClient } from '@prisma/client';

// En développement, Next.js recharge les modules à chaque changement.
// On met le client Prisma en cache global pour éviter d'ouvrir
// une nouvelle connexion à chaque hot-reload.
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
