'use client';

import { Bell, Search, X } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import Image from 'next/image';

type Notif = {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};

// En-tête du dashboard : recherche de cryptos, notifications, profil utilisateur
export function Header() {
  const { data: session } = useSession();
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [showPanel, setShowPanel] = useState(false);

  const unread = notifs.filter((n) => !n.read).length;

  // Charger les notifications au montage
  const loadNotifs = () => {
    fetch('/api/user/notifications')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setNotifs(data))
      .catch(() => {});
  };

  useEffect(() => {
    loadNotifs();
    // Rechargement toutes les 30 secondes
    const interval = setInterval(loadNotifs, 30000);
    return () => clearInterval(interval);
  }, []);

  // Quand le client ouvre le panneau : marquer tout comme lu
  const openPanel = () => {
    setShowPanel(true);
    if (unread > 0) {
      setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
      fetch('/api/user/notifications', { method: 'POST' });
    }
  };

  return (
    <header className="relative flex items-center justify-between border-b border-border bg-surface/40 backdrop-blur-glass px-6 py-4">
      <div className="relative w-full max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
        <input
          type="text"
          placeholder="Rechercher une crypto (ex: BTC, ETH...)"
          className="w-full rounded-lg border border-border bg-surface-light py-2 pl-9 pr-3 text-sm text-white placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-gold"
        />
      </div>

      <div className="flex items-center gap-4">
        {/* 🔔 Cloche avec badge du nombre de messages non lus */}
        <button onClick={openPanel} className="relative text-muted hover:text-white">
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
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

      {/* 📬 Panneau des notifications */}
      {showPanel && (
        <div className="absolute right-4 top-full z-50 mt-2 w-96 rounded-lg border border-border bg-surface-light shadow-xl">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="font-semibold text-white">📬 Mes messages</span>
            <button onClick={() => setShowPanel(false)} className="text-muted hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifs.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-muted">
                Aucun message pour le moment.
              </p>
            ) : (
              notifs.map((n) => (
                <div
                  key={n.id}
                  className={`border-b border-border/50 px-4 py-3 ${!n.read ? 'bg-gold/5' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">{n.title}</p>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-danger" />}
                  </div>
                  <p className="mt-1 text-sm text-neutral-300">{n.body}</p>
                  <p className="mt-1 text-xs text-muted">
                    {new Date(n.createdAt).toLocaleString('fr-FR')}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </header>
  );
}
