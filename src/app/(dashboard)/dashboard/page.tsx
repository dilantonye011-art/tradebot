'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { PriceChart } from '@/components/charts/PriceChart';
import { Table, Column } from '@/components/ui/Table';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { TrendingUp, TrendingDown, Wallet, Activity, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import type { Transaction, Signal } from '@/types';

interface FundAdjustmentRow {
  id: string;
  type: 'CREDIT' | 'DEBIT';
  amount: number;
  reason: string;
  createdAt: string;
}

// Données de démonstration — à remplacer par des appels à
// /api/transactions, /api/signals et une requête Prisma pour le solde.
const mockBalanceHistory = Array.from({ length: 30 }, (_, i) => ({
  time: `2026-07-${String(i + 1).padStart(2, '0')}`,
  value: 10000 + Math.sin(i / 3) * 800 + i * 40,
}));

const mockTransactions: Transaction[] = [
  { id: '1', asset: 'BTC/USDT', type: 'BUY', amount: 0.05, price: 64200, total: 3210, status: 'FILLED', createdAt: '2026-08-05' },
  { id: '2', asset: 'ETH/USDT', type: 'SELL', amount: 1.2, price: 3150, total: 3780, status: 'FILLED', createdAt: '2026-08-04' },
  { id: '3', asset: 'BTC/USDT', type: 'BUY', amount: 0.02, price: 63800, total: 1276, status: 'PENDING', createdAt: '2026-08-04' },
  { id: '4', asset: 'SOL/USDT', type: 'SELL', amount: 15, price: 142, total: 2130, status: 'FILLED', createdAt: '2026-08-03' },
  { id: '5', asset: 'ETH/USDT', type: 'BUY', amount: 0.8, price: 3080, total: 2464, status: 'FILLED', createdAt: '2026-08-02' },
];

const mockSignals: Signal[] = [
  { id: '1', symbol: 'BTC/USDT', action: 'BUY', confidence: 82, timestamp: Date.now() },
  { id: '2', symbol: 'ETH/USDT', action: 'HOLD', confidence: 55, timestamp: Date.now() },
  { id: '3', symbol: 'SOL/USDT', action: 'SELL', confidence: 71, timestamp: Date.now() },
];

const columns: Column<Transaction>[] = [
  { key: 'asset', label: 'Actif', sortable: true },
  {
    key: 'type',
    label: 'Type',
    render: (row) => (
      <span className={row.type === 'BUY' ? 'text-success' : 'text-danger'}>
        {row.type === 'BUY' ? 'Achat' : 'Vente'}
      </span>
    ),
  },
  { key: 'amount', label: 'Montant', sortable: true },
  { key: 'total', label: 'Total', render: (row) => formatCurrency(row.total) },
  {
    key: 'status',
    label: 'Statut',
    render: (row) => (
      <span className="rounded-full bg-surface-light px-2 py-0.5 text-xs">
        {row.status === 'FILLED' ? 'Exécuté' : row.status === 'PENDING' ? 'En attente' : row.status}
      </span>
    ),
  },
];

const signalColors: Record<string, string> = {
  BUY: 'bg-success/20 text-success',
  SELL: 'bg-danger/20 text-danger',
  HOLD: 'bg-muted/20 text-muted',
};

const signalLabels: Record<string, string> = { BUY: 'ACHAT', SELL: 'VENTE', HOLD: 'ATTENTE' };

export default function DashboardPage() {
  const [balance, setBalance] = useState<number | null>(null);
  const [adjustments, setAdjustments] = useState<FundAdjustmentRow[]>([]);
  const [isLoadingBalance, setIsLoadingBalance] = useState(true);
  const dailyPnl = 2.34;
  const activePositions = 4;

  useEffect(() => {
    const loadAccountData = async () => {
      try {
        const [profileRes, adjustmentsRes] = await Promise.all([
          fetch('/api/user/profile'),
          fetch('/api/user/fund-adjustments'),
        ]);
        if (profileRes.ok) {
          const profile = await profileRes.json();
          setBalance(profile.balance ?? 0);
        }
        if (adjustmentsRes.ok) {
          setAdjustments(await adjustmentsRes.json());
        }
      } finally {
        setIsLoadingBalance(false);
      }
    };
    loadAccountData();
  }, []);

  return (
    <div className="space-y-6">
      {/* En-tête avec métriques clés */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Solde total</p>
              <p className="text-2xl font-bold text-white mt-1">
                {isLoadingBalance ? '...' : formatCurrency(balance ?? 0)}
              </p>
            </div>
            <Wallet className="h-8 w-8 text-gold" />
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Variation journalière</p>
              <p className={`text-2xl font-bold mt-1 ${dailyPnl >= 0 ? 'text-success' : 'text-danger'}`}>
                {formatPercent(dailyPnl)}
              </p>
            </div>
            {dailyPnl >= 0 ? <TrendingUp className="h-8 w-8 text-success" /> : <TrendingDown className="h-8 w-8 text-danger" />}
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Positions actives</p>
              <p className="text-2xl font-bold text-white mt-1">{activePositions}</p>
            </div>
            <Activity className="h-8 w-8 text-gold" />
          </div>
        </Card>
      </div>

      {/* Graphique d'évolution du solde */}
      <Card title="Évolution du solde (30 jours)">
        <PriceChart
          data={mockBalanceHistory.map((d) => ({ time: d.time, value: d.value }))}
          height={280}
        />
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Signaux automatiques */}
        <Card title="Signaux automatiques" className="lg:col-span-1">
          <div className="space-y-3">
            {mockSignals.map((signal) => (
              <div key={signal.id} className="flex items-center justify-between rounded-lg bg-surface-light/50 p-3">
                <span className="text-sm font-medium text-white">{signal.symbol}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted">{signal.confidence}%</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${signalColors[signal.action]}`}>
                    {signalLabels[signal.action]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Indicateurs de performance */}
        <Card title="Performance" className="lg:col-span-2">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-xs text-muted mb-1">ROI</p>
              <p className="text-xl font-bold text-success">+18.4%</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted mb-1">Sharpe Ratio</p>
              <p className="text-xl font-bold text-white">1.72</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted mb-1">Max Drawdown</p>
              <p className="text-xl font-bold text-danger">-9.1%</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Activité récente sur le compte : dépôts et retraits validés par un admin */}
      <Card title="Activité récente sur le compte">
        {adjustments.length === 0 ? (
          <p className="text-sm text-muted text-center py-6">Aucun mouvement pour le moment.</p>
        ) : (
          <div className="space-y-3">
            {adjustments.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-lg bg-surface-light/50 p-3">
                <div className="flex items-center gap-3">
                  {a.type === 'CREDIT' ? (
                    <ArrowUpCircle className="h-5 w-5 text-success" />
                  ) : (
                    <ArrowDownCircle className="h-5 w-5 text-danger" />
                  )}
                  <div>
                    <p className="text-sm text-white">{a.reason}</p>
                    <p className="text-xs text-muted">
                      {new Date(a.createdAt).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
                <span className={`text-sm font-semibold ${a.type === 'CREDIT' ? 'text-success' : 'text-danger'}`}>
                  {a.type === 'CREDIT' ? '+' : '-'}
                  {formatCurrency(a.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Dernières transactions */}
      <Card title="Dernières transactions">
        <Table columns={columns} data={mockTransactions} pageSize={5} />
      </Card>
    </div>
  );
}
