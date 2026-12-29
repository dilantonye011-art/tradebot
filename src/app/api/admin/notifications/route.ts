import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// POST /api/admin/notifications
// Accepte : { title, body, target: "all" } OU { title, body, userIds: [...] } OU { title, body, target: { userIds } }
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as { role?: string } | undefined)?.role;

    if (!session?.user || role !== 'ADMIN') {
      return NextResponse.json({ error: 'Accès réservé aux administrateurs' }, { status: 403 });
    }

    const data = await req.json();
    const title: string = data?.title ?? '';
    const body: string = data?.body ?? '';

    if (!title.trim() || !body.trim()) {
      return NextResponse.json({ error: 'Titre et message requis' }, { status: 400 });
    }

    // Déterminer les destinataires, peu importe le format envoyé par le frontend
    let userIds: string[] = [];

    if (data?.target === 'all') {
      const users = await prisma.user.findMany({
        where: { role: { not: 'ADMIN' } },
        select: { id: true },
      });
      userIds = users.map((u) => u.id);
    } else if (Array.isArray(data?.userIds)) {
      userIds = data.userIds;
    } else if (Array.isArray(data?.target?.userIds)) {
      userIds = data.target.userIds;
    } else if (typeof data?.userId === 'string') {
      userIds = [data.userId];
    } else {
      // Fallback : envoyons à tous les clients
      const users = await prisma.user.findMany({
        where: { role: { not: 'ADMIN' } },
        select: { id: true },
      });
      userIds = users.map((u) => u.id);
    }

    if (userIds.length === 0) {
      return NextResponse.json({ error: 'Aucun destinataire trouvé' }, { status: 400 });
    }

    await prisma.notification.createMany({
      data: userIds.map((userId) => ({
        userId,
        title: title.trim(),
        body: body.trim(),
      })),
    });

    return NextResponse.json({ sent: userIds.length });
  } catch (err) {
    console.error('❌ Erreur /api/admin/notifications :', err);
    return NextResponse.json(
      { error: 'Erreur serveur', details: String(err) },
      { status: 500 }
    );
  }
}
