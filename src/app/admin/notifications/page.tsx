"use client";

import { useEffect, useState } from "react";

export function NotificationBell() {
  const [unread, setUnread] = useState(150);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => {
        setItems(d.notifications ?? []);
        setUnread((d.notifications ?? []).filter((n: any) => !n.read).length);
      });
  }, []);

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="relative p-2">
        🔔
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1.5">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white border rounded shadow-lg max-h-96 overflow-auto z-50">
          {items.length === 0 ? (
            <p className="p-4 text-sm text-gray-500">Aucune notification</p>
          ) : (
            items.map((n) => (
              <div
                key={n.id}
                onClick={() => fetch("/api/notifications", { method: "PATCH", body: JSON.stringify({ id: n.id }) })}
                className={`p-3 border-b text-sm cursor-pointer hover:bg-gray-50 ${!n.read ? "font-semibold bg-blue-50" : ""}`}
              >
                <p className="font-bold">{n.title}</p>
                <p className="whitespace-pre-wrap">{n.body}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

const revenue = await prisma.subscription.aggregate({
  where: { status: "ACTIVE" },
  _sum: { amount: true },
});


"use client";

import { useState } from "react";

export default function AdminNotifications() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function send(target: "all" | { userIds: string[] }) {
    if (!confirm("Envoyer ce message ? Action irréversible.")) return;
    setLoading(true);
    const res = await fetch("/api/admin/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, target }),
    });
    const data = await res.json();
    setLoading(false);
    setMessage(res.ok ? `✅ Envoyé à data.sentmembre(s)‘:‘❌{data.sent} membre(s)` : `❌data.sentmembre(s)‘:‘❌{data.error}`);
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">📩 Notifications aux membres</h1>
      <input
        className="w-full border rounded p-2"
        placeholder="Objet du message"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        className="w-full border rounded p-2 h-40"
        placeholder="Message..."
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <div className="flex gap-3">
        <button
          disabled={loading}
          onClick={() => send("all")}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          Envoyer à tous les membres
        </button>
      </div>
      {message && <p className="text-sm">{message}</p>}
    </div>
  );
}
