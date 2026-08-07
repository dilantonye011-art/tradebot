'use client';

import { SessionProvider } from 'next-auth/react';

// Wrapper client requis par NextAuth pour exposer useSession()
// aux composants côté client (App Router).
export function AuthProvider({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
