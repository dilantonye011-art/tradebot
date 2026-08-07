import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth';

// Handler NextAuth pour toutes les routes /api/auth/* (signin, callback, session...)
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
