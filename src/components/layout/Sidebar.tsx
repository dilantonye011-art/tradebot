'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { LayoutDashboard, LineChart, History, Settings, TrendingUp, ShieldCheck, UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/trading', label: 'Trading', icon: LineChart },
  { href: '/history', label: 'Historique', icon: History },
  { href: '/settings', label: 'Paramètres', icon: Settings },
];

// Navigation latérale minimaliste, mise en surbrillance dorée sur la page active.
// Le lien "Admin" n'apparaît que pour les utilisateurs ayant le rôle ADMIN
// (la route est de toute façon protégée côté middleware, ceci n'est qu'un confort visuel).
export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === 'ADMIN';

  const navItems = isAdmin
    ? [...NAV_ITEMS, { href: '/admin', label: 'Administration', icon: ShieldCheck }]
    : (session?.user as { role?: string } | undefined)?.role === 'MANAGER'
      ? [...NAV_ITEMS, { href: '/members', label: 'Ajouter un membre', icon: UserPlus }]
      : NAV_ITEMS;

  return (
    <aside className="hidden md:flex w-64 flex-col border-r border-border bg-surface/40 backdrop-blur-glass p-4">
      <div className="flex items-center gap-2 px-2 py-4 mb-4">
        <TrendingUp className="h-6 w-6 text-gold" />
        <span className="text-lg font-bold text-white">TradeBot</span>
      </div>

      <nav className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                active ? 'bg-gold/10 text-gold font-medium' : 'text-muted hover:bg-surface-light hover:text-white'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
