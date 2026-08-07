'use client';

import { useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { useTradingStore } from '@/stores/useTradingStore';

// Schéma de validation d'un ordre — cohérent avec la validation
// côté serveur dans /api/orders (défense en profondeur)
const orderSchema = z.object({
  amount: z.number().positive('Le montant doit être positif'),
  price: z.number().positive().optional(),
});

type OrderKind = 'MARKET' | 'LIMIT' | 'STOP_LOSS';

// Panneau de passage d'ordre : market / limit / stop-loss
export function OrderForm() {
  const { selectedSymbol, livePrice } = useTradingStore();
  const { push } = useToast();
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<OrderKind>('MARKET');
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = orderSchema.safeParse({
      amount: parseFloat(amount),
      price: price ? parseFloat(price) : undefined,
    });

    if (!parsed.success) {
      push(parsed.error.issues[0].message, 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: selectedSymbol,
          type: orderType,
          side,
          amount: parsed.data.amount,
          price: parsed.data.price,
        }),
      });
      if (!res.ok) throw new Error('Échec du passage d\'ordre');
      push('Ordre passé avec succès', 'success');
      setAmount('');
      setPrice('');
    } catch {
      push('Erreur lors du passage de l\'ordre', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setSide('BUY')}
          className={`rounded-lg py-2 text-sm font-medium ${side === 'BUY' ? 'bg-success text-white' : 'bg-surface-light text-muted'}`}
        >
          Acheter
        </button>
        <button
          type="button"
          onClick={() => setSide('SELL')}
          className={`rounded-lg py-2 text-sm font-medium ${side === 'SELL' ? 'bg-danger text-white' : 'bg-surface-light text-muted'}`}
        >
          Vendre
        </button>
      </div>

      <select
        value={orderType}
        onChange={(e) => setOrderType(e.target.value as OrderKind)}
        className="w-full rounded-lg border border-border bg-surface-light py-2 px-3 text-sm text-white"
      >
        <option value="MARKET">Market</option>
        <option value="LIMIT">Limit</option>
        <option value="STOP_LOSS">Stop-Loss</option>
      </select>

      {orderType !== 'MARKET' && (
        <input
          type="number"
          step="0.01"
          placeholder={`Prix ${livePrice ? `(actuel: ${livePrice})` : ''}`}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full rounded-lg border border-border bg-surface-light py-2 px-3 text-sm text-white"
        />
      )}

      <input
        type="number"
        step="0.0001"
        placeholder="Montant"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        required
        className="w-full rounded-lg border border-border bg-surface-light py-2 px-3 text-sm text-white"
      />

      <Button
        type="submit"
        variant={side === 'BUY' ? 'primary' : 'danger'}
        isLoading={isSubmitting}
        className="w-full"
      >
        {side === 'BUY' ? 'Acheter' : 'Vendre'} {selectedSymbol}
      </Button>
    </form>
  );
}
