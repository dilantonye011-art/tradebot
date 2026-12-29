"use client";
import { useEffect, useState } from "react";

type Notif = {
  id: string; userId: string; title: string; body: string;
  read: boolean; createdAt: string;
  user?: { name?: string; email?: string };
};

export default function TrackingPage() {
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [msg, setMsg] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/notifications-tracking");
    if (res.ok) setNotifs(await res.json());
  };
  useEffect(() => { load(); }, []);

  const sendReply = async (userId: string) => {
    const res = await fetch("/api/admin/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId: userId, title: "↩️ Réponse de l'admin", body: replyText }),
    });
    if (res.ok) {
      setMsg("✅ Réponse envoyée !");
      setReplyTo(null);
      setReplyText("");
    } else {
      const err = await res.json().catch(() => ({}));
      setMsg(`❌ ${err.error || "Erreur"}`);
    }
  };

  return (
    <div className="mx-auto max-w-4xl p-6 text-white">
      <h1 className="mb-6 text-2xl font-bold">👁️ Suivi des notifications</h1>
      {msg && <p className="mb-4">{msg}</p>}

      {notifs.length === 0 && <p>Aucune notification pour le moment.</p>}

      <ul className="space-y-3">
        {notifs.map((n) => (
          <li key={n.id} className="rounded-lg bg-neutral-900 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold">
                  {n.title}{" "}
                  <span className={`ml-2 rounded px-2 py-0.5 text-xs ${
                    n.read ? "bg-green-900 text-green-300" : "bg-yellow-900 text-yellow-300"
                  }`}>
                    {n.read ? "✅ Lu" : "👀 Non lu"}
                  </span>
                </p>
                <p className="mt-1 text-sm text-neutral-300">{n.body}</p>
                <p className="mt-1 text-xs text-neutral-500">
                  {n.user?.name || n.user?.email || n.userId} —{" "}
                  {new Date(n.createdAt).toLocaleString("fr-FR")}
                </p>
              </div>
              <button
                onClick={() => setReplyTo(replyTo === n.id ? null : n.id)}
                className="rounded bg-amber-500 px-3 py-1 text-sm font-semibold text-black hover:bg-amber-400"
              >
                ↩️ Répondre
              </button>
            </div>

            {replyTo === n.id && (
              <div className="mt-3 space-y-2">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Votre réponse..."
                  className="w-full rounded bg-neutral-800 p-2 text-sm"
                  rows={3}
                />
                <button
                  onClick={() => sendReply(n.userId)}
                  className="rounded bg-amber-500 px-4 py-1 font-semibold text-black hover:bg-amber-400"
                >
                  Envoyer la réponse
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
