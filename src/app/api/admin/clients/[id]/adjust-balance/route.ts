import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

const adjustSchema = z.object({
  type: z.enum(['CREDIT', 'DEBIT']),
  amount: z.number().positive('Le montant doit être positif'),
  reason: z.string().min(3, 'Merci de préciser une raison (ex: référence du virement)'),
});

// POST /api/admin/clients/[id]/adjust-balance
// Permet à un admin d'augmenter ou de réduire le solde d'un client suite
// à un paiement validé manuellement (virement reçu, retrait effectué...).
// Chaque ajustement est journalisé dans FundAdjustment pour garder une piste d'audit.
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const adminRole = (session?.user as { role?: string; id?: string } | undefined)?.role;
  const adminId = (session?.user as { id?: string } | undefined)?.id;

  if (!session?.user || adminRole !== 'ADMIN' || !adminId) {
    return NextResponse.json({ error: 'Accès réservé aux administrateurs' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = adjustSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { type, amount, reason } = parsed.data;
  const clientId = params.id;

  const client = await prisma.user.findUnique({ where: { id: clientId } });
  if (!client) {
    return NextResponse.json({ error: 'Client introuvable' }, { status: 404 });
  }

  const delta = type === 'CREDIT' ? amount : -amount;
  if (type === 'DEBIT' && client.balance + delta < 0) {
    return NextResponse.json({ error: 'Le solde du client ne peut pas devenir négatif' }, { status: 400 });
  }

  // Transaction atomique : on met à jour le solde ET on journalise l'ajustement ensemble
  const [updatedClient] = await prisma.$transaction([
    prisma.user.update({
      where: { id: clientId },
      data: { balance: { increment: delta } },
    }),
    prisma.fundAdjustment.create({
      data: { clientId, adminId, type, amount, reason },
    }),
  ]);

  return NextResponse.json({ id: updatedClient.id, balance: updatedClient.balance });
}
