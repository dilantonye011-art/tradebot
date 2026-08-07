'use client';

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Table, Column } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/utils';
import { Download } from 'lucide-react';
import type { Transaction } from '@/types';

// Données de démonstration — à remplacer par un appel à
// GET /api/transactions?page=&type=&asset=&from=&to=
const allTransactions: Transaction[] = Array.from({ length: 42 }, (_, i) => ({
  id: String(i + 1),
  asset: ['BTC/USDT', 'ETH/USDT', 'SOL/USDT'][i % 3],
  type: (i % 2 === 0 ? 'BUY' : 'SELL') as 'BUY' | 'SELL',
  amount: parseFloat((Math.random() * 2).toFixed(4)),
  price: 60000 + Math.random() * 5000,
  total: 0,
  status: (i % 5 === 0 ? 'PENDING' : 'FILLED') as 'PENDING' | 'FILLED',
  createdAt: `2026-07-${String((i % 28) + 1).padStart(2, '0')}`,
})).map((t) => ({ ...t, total: t.amount * t.price }));

// Génère et déclenche le téléchargement d'un export CSV des transactions filtrées
function exportToCsv(transactions: Transaction[]) {
  const header = 'Actif,Type,Montant,Prix,Total,Statut,Date\n';
  const rows = transactions
    .map((t) => `${t.asset},${t.type},${t.amount},${t.price.toFixed(2)},${t.total.toFixed(2)},${t.status},${t.createdAt}`)
    .join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'tradebot_historique.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export default function HistoryPage() {
  const [assetFilter, setAssetFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  const filtered = useMemo(() => {
    return allTransactions.filter(
      (t) => (assetFilter === 'ALL' || t.asset === assetFilter) && (typeFilter === 'ALL' || t.type === typeFilter)
    );
  }, [assetFilter, typeFilter]);

  const totalVolume = filtered.reduce((sum, t) => sum + t.total, 0);

  const columns: Column<Transaction>[] = [
    { key: 'createdAt', label: 'Date', sortable: true },
    { key: 'asset', label: 'Actif', sortable: true },
    {
      key: 'type',
      label: 'Type',
      render: (row) => <span className={row.type === 'BUY' ? 'text-success' : 'text-danger'}>{row.type === 'BUY' ? 'Achat' : 'Vente'}</span>,
    },
    { key: 'amount', label: 'Montant', sortable: true },
    { key: 'price', label: 'Prix', render: (row) => formatCurrency(row.price) },
    { key: 'total', label: 'Total', sortable: true, render: (row) => formatCurrency(row.total) },
    {
      key: 'status',
      label: 'Statut',
      render: (row) => (
        <span className="rounded-full bg-surface-light px-2 py-0.5 text-xs">
          {row.status === 'FILLED' ? 'Exécuté' : 'En attente'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-sm text-muted">Nombre de transactions</p>
          <p className="text-2xl font-bold text-white mt-1">{filtered.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Volume total</p>
          <p className="text-2xl font-bold text-white mt-1">{formatCurrency(totalVolume)}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Frais estimés</p>
          <p className="text-2xl font-bold text-white mt-1">{formatCurrency(totalVolume * 0.001)}</p>
        </Card>
      </div>

      <Card
        title="Historique des transactions"
        actions={
          <Button variant="secondary" onClick={() => exportToCsv(filtered)}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        }
      >
        <div className="flex flex-wrap gap-3 mb-4">
          <select
            value={assetFilter}
            onChange={(e) => setAssetFilter(e.target.value)}
            className="rounded-lg border border-border bg-surface-light py-2 px-3 text-sm text-white"
          >
            <option value="ALL">Tous les actifs</option>
            <option value="BTC/USDT">BTC/USDT</option>
            <option value="ETH/USDT">ETH/USDT</option>
            <option value="SOL/USDT">SOL/USDT</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-border bg-surface-light py-2 px-3 text-sm text-white"
          >
            <option value="ALL">Tous les types</option>
            <option value="BUY">Achat</option>
            <option value="SELL">Vente</option>
          </select>
        </div>

        <Table columns={columns} data={filtered} pageSize={10} />
      </Card>
    </div>
  );
}