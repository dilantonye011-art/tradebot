import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  maxRiskPerTrade: z.number().min(0.1).max(100).optional(),
  globalStopLoss: z.number().min(0.1).max(100).optional(),
  emailNotifs: z.boolean().optional(),
  pushNotifs: z.boolean().optional(),
});

// GET /api/user/profile — profil de l'utilisateur connecté
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: (session.user as { id: string }).id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      balance: true,
      maxRiskPerTrade: true,
      globalStopLoss: true,
      emailNotifs: true,
      pushNotifs: true,
    },
  });

  return NextResponse.json(user);
}

// PUT /api/user/profile — mise à jour du profil et des préférences
export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: (session.user as { id: string }).id },
    data: parsed.data,
  });

  return NextResponse.json({ id: updated.id, name: updated.name });
}
