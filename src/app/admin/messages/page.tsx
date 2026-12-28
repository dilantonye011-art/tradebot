"use client";

import { useEffect, useState } from "react";

export default function MessagesPage() {
  const [clients, setClients] = useState<{ id: string; name: string; email: string }[]>([]);
  const [clientId, setClientId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");

  // Charger la liste des clients
  useEffect(() => {
    fetch("/api/admin/clients")
      .then((r) => r.json())
      .then(setClients)
      .catch(console.error);
  }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId, title, body }),
    });

    if (res.ok) {
      setMessage("✅ Message envoyé !");
      setTitle("");
      setBody("");
    } else {
      const data = await res.json();
      setMessage(`❌ ${data.error}`);
    }
  }

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-bold">Envoyer un message</h1>
<div className="mb-6 flex gap-4">
  <a 
    href="/admin/messages"
    className="rounded-lg bg-yellow-500 px-5 py-2 font-semibold text-black hover:bg-yellow-400"
  >
    ✉️ Envoyer un message
  </a>
  <a
    href="/admin/notifications"
    className="rounded-lg bg-neutral-800 px-5 py-2 font-semibold text-white hover:bg-neutral-700"
  >
    🔔 Envoyer une notification
  </a>
</div>



      <form onSubmit={send} className="space-y-4">
        <select
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          required
          className="w-full rounded-lg bg-neutral-800 p-3"
        >
          <option value="">— Choisir un client —</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name ?? c.email}
            </option>
          ))}
        </select>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titre du message"
          required
          className="w-full rounded-lg bg-neutral-800 p-3"
        />

        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Votre message..."
          rows={4}
          required
          className="w-full rounded-lg bg-neutral-800 p-3"
        />

        <button className="rounded-lg bg-yellow-500 px-5 py-2 font-semibold text-black">
          Envoyer
        </button>
      </form>

      {message && <p className="mt-2">{message}</p>}
    </div>
  );
}
