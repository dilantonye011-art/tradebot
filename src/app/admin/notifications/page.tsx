"use client";

import { useEffect, useState } from "react";

export default function NotificationsAdminPage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, target: "all" }),
    });

    if (res.ok) {
      setMessage("✅ Notification envoyée à tous les clients !");
      setTitle("");
      setBody("");
    } else {
      const data = await res.json();
      setMessage(`❌ ${data.error}`);
    }
  }

  

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-bold">Envoyer une notification</h1>

      <form onSubmit={send} className="space-y-4">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titre"
          required
          className="w-full rounded-lg bg-neutral-800 p-3"
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Message..."
          rows={4}
          required
          className="w-full rounded-lg bg-neutral-800 p-3"
        />
        <button className="rounded-lg bg-yellow-500 px-5 py-2 font-semibold text-black">
          Envoyer à tous
        </button>
      </form>

      {message && <p className="mt-2">{message}</p>}
    </div>
  );
}
