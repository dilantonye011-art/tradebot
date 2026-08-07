import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { rateLimit } from '@/lib/rate-limit';

const orderSchema = z.object({
  symbol: z.string().min(3),
  type: z.enum(['MARKET', 'LIMIT', 'STOP_LOSS']),
  side: z.enum(['BUY', 'SELL']),
  amount: z.number().positive(),
  price: z.number().positive().optional(),
  stopPrice: z.number().positive().optional(),
});

// POST /api/orders — passage d'un ordre (market, limit ou stop-loss)
// Un ordre LIMIT ou STOP_LOSS doit obligatoirement fournir un prix associé.
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  if (!rateLimit(`orders:${userId}`, 10, 60_000)) {
    return NextResponse.json({ error: 'Trop de requêtes, réessayez plus tard' }, { status: 429 });
  }

  const body = await req.json();
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { symbol, type, side, amount, price, stopPrice } = parsed.data;

  if (type !== 'MARKET' && !price) {
    return NextResponse.json({ error: 'Un prix est requis pour un ordre limit ou stop-loss' }, { status: 400 });
  }

  // Dans une implémentation réelle, l'ordre serait ensuite transmis
  // à l'exchange (Binance/Coinbase) via les clés API chiffrées de l'utilisateur,
  // puis le statut serait mis à jour de manière asynchrone (webhook ou polling).
  const order = await prisma.order.create({
    data: { userId, symbol, type, side, amount, price, stopPrice, status: 'PENDING' },
  });

  return NextResponse.json(order, { status: 201 });
}

// GET /api/orders — liste des ordres de l'utilisateur connecté
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: (session.user as { id: string }).id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return NextResponse.json(orders);
}
