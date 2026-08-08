import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET /api/user/fund-adjustments — historique des créditations/débits
// effectués par un admin sur le compte de l'utilisateur connecté.
// Permet au client de vérifier qu'un dépôt ou retrait a bien été validé.
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const clientId = (session.user as { id: string }).id;

  const adjustments = await prisma.fundAdjustment.findMany({
    where: { clientId },
    orderBy: { createdAt: 'desc' },
    take: 20,
    select: {
      id: true,
      type: true,
      amount: true,
      reason: true,
      createdAt: true,
    },
  });

  return NextResponse.json(adjustments);
}
