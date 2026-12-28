import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// Vérifie que l'utilisateur connecté a le rôle ADMIN, sinon rejette la requête.
// Utilisé par toutes les routes /api/admin/*.
async function requireAdmin() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;

  // DEBUG : affiche dans les logs Vercel ce que la session contient réellement
  console.log('[requireAdmin] session user:', session?.user, '| role:', role);

  if (!session?.user || role?.toUpperCase() !== 'ADMIN') {
    return null;
  }
  return session;
}

// GET /api/admin/clients — liste tous les clients avec :
// - leur solde actuel (ajustable manuellement par l'admin)
// - le revenu généré pour la plateforme (somme des frais de transaction)
// - leur P&L de trading cumulé (somme des snapshots de solde)
export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json(
      { error: 'Accès réservé aux administrateurs' },
      { status: 403 }
    );
  }

  const clients = await prisma.user.findMany({
    where: { role: 'CLIENT' },
    select: {
      id: true,
      name: true,
      email: true,
      balance: true,
      createdAt: true,
      transactions: { select: { fee: true } },
      balances: { orderBy: { createdAt: 'desc' }, take: 1, select: { pnl: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const rows = clients.map((c) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    balance: c.balance,
    createdAt: c.createdAt,
    // Revenu plateforme : somme de tous les frais prélevés sur ce client
    platformRevenue: c.transactions.reduce((sum, t) => sum + t.fee, 0),
    // P&L le plus récent connu pour ce client (variation journalière du dernier snapshot)
    clientPnl: c.balances[0]?.pnl ?? 0,
  }));

  return NextResponse.json(rows);
}
