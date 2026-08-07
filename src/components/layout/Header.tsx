'use client';

import { Bell, Search } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import Image from 'next/image';

// En-tête du dashboard : recherche de cryptos, notifications, profil utilisateur
export function Header() {
  const { data: session } = useSession();

  return (
    <header className="flex items-center justify-between border-b border-border bg-surface/40 backdrop-blur-glass px-6 py-4">
      <div className="relative w-full max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
        <input
          type="text"
          placeholder="Rechercher une crypto (ex: BTC, ETH...)"
          className="w-full rounded-lg border border-border bg-surface-light py-2 pl-9 pr-3 text-sm text-white placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-gold"
        />
      </div>

      <div className="flex items-center gap-4">
        <button className="relative text-muted hover:text-white">
          <Bell className="h-5 w-5" />
          <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-danger" />
        </button>

        {session?.user && (
          <button onClick={() => signOut()} className="flex items-center gap-2">
            {session.user.image ? (
              <Image src={session.user.image} alt="Profil" width={32} height={32} className="rounded-full" />
            ) : (
              <div className="h-8 w-8 rounded-full bg-gold/20 flex items-center justify-center text-gold text-sm font-semibold">
                {session.user.name?.[0] ?? 'U'}
              </div>
            )}
            <span className="text-sm text-white hidden sm:inline">{session.user.name}</span>
          </button>
        )}
      </div>
    </header>
  );
}
