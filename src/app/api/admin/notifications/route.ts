import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// POST /api/admin/notifications
// Body: { title, body, target: "all" | { userIds: string[] } }
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;

  if (!session?.user || role !== 'ADMIN') {
    return NextResponse.json({ error: 'Accès réservé aux administrateurs' }, { status: 403 });
  }

  const { title, body, target } = await req.json();

  if (!title?.trim() || !body?.trim()) {
    return NextResponse.json({ error: 'Titre et message requis' }, { status: 400 });
  }

  const users =
    target === 'all'
      ? await prisma.user.findMany({ where: { role: { not: 'ADMIN' } }, select: { id: true } })
      : await prisma.user.findMany({
          where: { id: { in: target.userIds } },
          select: { id: true },
        });

  await prisma.notification.createMany({
    data: users.map((u) => ({ userId: u.id, title: title.trim(), body: body.trim() })),
  });

  return NextResponse.json({ sent: users.length });
}
