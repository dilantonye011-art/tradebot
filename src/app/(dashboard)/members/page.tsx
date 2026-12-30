'use client';

import { useState } from 'react';

const FIELDS = [
  { name: 'name', type: 'text', label: 'Nom' },
  { name: 'email', type: 'email', label: 'E-mail' },
  { name: 'password', type: 'password', label: 'Mot de passe provisoire' },
];

export default function MembersPage() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json();
      if (res.ok) form.reset();
      setMessage(res.ok ? 'Membre ajouté.' : data.error);
    } catch {
      setMessage('Erreur réseau, réessayez.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <h1 className="text-xl font-bold text-white">Ajouter un membre</h1>
      {FIELDS.map((f) => (
        <input
          key={f.name}
          name={f.name}
          type={f.type}
          placeholder={f.label}
          required
          autoComplete="off"
          className="w-full rounded-lg border border-border bg-surface-light py-2 px-3 text-sm text-white"
        />
      ))}
      <button disabled={loading} className="w-full rounded-lg bg-gold py-2 text-sm font-medium text-black">
        {loading ? 'Ajout...' : 'Ajouter'}
      </button>
      {message && <p className="text-sm text-muted">{message}</p>}
    </form>
  );
}
