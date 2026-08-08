'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Table, Column } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { Wallet, TrendingUp, Users, Plus, Minus } from 'lucide-react';

interface ClientRow {
  id: string;
  name: string | null;
  email: string;
  balance: number;
  platformRevenue: number;
  clientPnl: number;
  createdAt: string;
}

// Page admin : vue d'ensemble de tous les clients avec leur solde, le revenu
// généré pour la plateforme (frais) et leur P&L de trading. Permet d'ajuster
// manuellement le solde d'un client suite à un paiement validé (dépôt/retrait).
export default function AdminPage() {
  const { push } = useToast();
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<ClientRow | null>(null);
  const [adjustType, setAdjustType] = useState<'CREDIT' | 'DEBIT'>('CREDIT');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadClients = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/clients');
      if (!res.ok) throw new Error('Erreur de chargement');
      const data = await res.json();
      setClients(data);
    } catch {
      push('Impossible de charger la liste des clients', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAdjustModal = (client: ClientRow, type: 'CREDIT' | 'DEBIT') => {
    setSelectedClient(client);
    setAdjustType(type);
    setAmount('');
    setReason('');
  };

  const handleAdjust = async () => {
    if (!selectedClient) return;
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      push('Montant invalide', 'error');
      return;
    }
    if (reason.trim().length < 3) {
      push('Merci de préciser une raison (ex: référence du virement)', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/clients/${selectedClient.id}/adjust-balance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: adjustType, amount: parsedAmount, reason }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? 'Échec de l\'ajustement');
      }
      push(
        adjustType === 'CREDIT' ? 'Solde crédité avec succès' : 'Solde débité avec succès',
        'success'
      );
      setSelectedClient(null);
      loadClients();
    } catch (err) {
      push(err instanceof Error ? err.message : 'Erreur inconnue', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalBalance = clients.reduce((sum, c) => sum + c.balance, 0);
  const totalRevenue = clients.reduce((sum, c) => sum + c.platformRevenue, 0);

  const columns: Column<ClientRow>[] = [
    {
      key: 'name',
      label: 'Client',
      render: (row) => (
        <div>
          <p className="text-white">{row.name ?? 'Sans nom'}</p>
          <p className="text-xs text-muted">{row.email}</p>
        </div>
      ),
    },
    { key: 'balance', label: 'Solde', sortable: true, render: (row) => formatCurrency(row.balance) },
    {
      key: 'platformRevenue',
      label: 'Revenu plateforme',
      sortable: true,
      render: (row) => <span className="text-gold">{formatCurrency(row.platformRevenue)}</span>,
    },
    {
      key: 'clientPnl',
      label: 'P&L client',
      sortable: true,
      render: (row) => (
        <span className={row.clientPnl >= 0 ? 'text-success' : 'text-danger'}>
          {formatPercent(row.clientPnl)}
        </span>
      ),
    },
    {
      key: 'id',
      label: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => openAdjustModal(row, 'CREDIT')} className="!px-2 !py-1">
            <Plus className="h-3.5 w-3.5 text-success" />
          </Button>
          <Button variant="secondary" onClick={() => openAdjustModal(row, 'DEBIT')} className="!px-2 !py-1">
            <Minus className="h-3.5 w-3.5 text-danger" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Nombre de clients</p>
              <p className="text-2xl font-bold text-white mt-1">{clients.length}</p>
            </div>
            <Users className="h-8 w-8 text-gold" />
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Solde total géré</p>
              <p className="text-2xl font-bold text-white mt-1">{formatCurrency(totalBalance)}</p>
            </div>
            <Wallet className="h-8 w-8 text-gold" />
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Revenu total plateforme</p>
              <p className="text-2xl font-bold text-success mt-1">{formatCurrency(totalRevenue)}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-success" />
          </div>
        </Card>
      </div>

      <Card title="Gestion des comptes clients">
        {isLoading ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : clients.length === 0 ? (
          <p className="text-sm text-muted text-center py-10">Aucun client pour le moment.</p>
        ) : (
          <Table columns={columns} data={clients} pageSize={10} />
        )}
      </Card>

      <Modal
        isOpen={selectedClient !== null}
        onClose={() => setSelectedClient(null)}
        title={adjustType === 'CREDIT' ? 'Créditer le compte' : 'Débiter le compte'}
        onConfirm={handleAdjust}
        confirmLabel={isSubmitting ? 'En cours...' : 'Valider'}
      >
        <div className="space-y-3">
          <p>
            Client : <span className="text-white">{selectedClient?.name ?? selectedClient?.email}</span>
          </p>
          <p>
            Solde actuel : <span className="text-white">{selectedClient && formatCurrency(selectedClient.balance)}</span>
          </p>
          <input
            type="number"
            step="0.01"
            placeholder="Montant"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface-light py-2 px-3 text-sm text-white"
          />
          <input
            type="text"
            placeholder="Raison (ex: virement reçu le 07/08/2026, réf. XXXX)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface-light py-2 px-3 text-sm text-white"
          />
        </div>
      </Modal>
    </div>
  );
}
