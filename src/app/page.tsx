import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Racine du site : redirige vers le dashboard si connecté, sinon vers /login
export default async function RootPage() {
  const session = await getServerSession(authOptions);
  redirect(session ? '/dashboard' : '/login');
}
