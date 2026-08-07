'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { KeyRound, Trash2 } from 'lucide-react';

// Page de paramètres : profil, règles de risque, notifications, clés API exchange
export default function SettingsPage() {
  const { push } = useToast();
  const [maxRisk, setMaxRisk] = useState(2);
  const [globalStopLoss, setGlobalStopLoss] = useState(10);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(false);
  const [modalOpen, setModalOpen] = useState<'binance' | 'coinbase' | null>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    // Appel réel : PUT /api/user/profile
    push('Profil mis à jour', 'success');
  };

  const handleSaveRisk = async () => {
    // Appel réel : PUT /api/user/profile avec { maxRiskPerTrade, globalStopLoss }
    push('Paramètres de risque enregistrés', 'success');
  };

  const handleRemoveKey = (provider: string) => {
    push(`Clé API ${provider} supprimée`, 'info');
    setModalOpen(null);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Profil */}
      <Card title="Profil">
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-muted mb-1.5">Nom</label>
              <input
                type="text"
                defaultValue="Jean Dupont"
                className="w-full rounded-lg border border-border bg-surface-light py-2 px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-muted mb-1.5">Email</label>
              <input
                type="email"
                defaultValue="jean.dupont@exemple.com"
                className="w-full rounded-lg border border-border bg-surface-light py-2 px-3 text-sm text-white"
              />
            </div>
          </div>
          <Button type="submit" variant="primary">Enregistrer le profil</Button>
        </form>
      </Card>

      {/* Paramètres de trading */}
      <Card title="Paramètres de trading">
        <div className="space-y-5">
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <label className="text-muted">Risque maximum par trade</label>
              <span className="text-gold font-medium">{maxRisk}%</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={10}
              step={0.5}
              value={maxRisk}
              onChange={(e) => setMaxRisk(parseFloat(e.target.value))}
              className="w-full accent-gold"
            />
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <label className="text-muted">Stop-loss global</label>
              <span className="text-gold font-medium">{globalStopLoss}%</span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={globalStopLoss}
              onChange={(e) => setGlobalStopLoss(parseFloat(e.target.value))}
              className="w-full accent-gold"
            />
          </div>
          <Button variant="primary" onClick={handleSaveRisk}>Enregistrer</Button>
        </div>
      </Card>

      {/* Notifications */}
      <Card title="Notifications">
        <div className="space-y-4">
          <label className="flex items-center justify-between">
            <span className="text-sm text-white">Notifications par email</span>
            <input type="checkbox" checked={emailNotifs} onChange={(e) => setEmailNotifs(e.target.checked)} className="accent-gold h-4 w-4" />
          </label>
          <label className="flex items-center justify-between">
            <span className="text-sm text-white">Notifications push</span>
            <input type="checkbox" checked={pushNotifs} onChange={(e) => setPushNotifs(e.target.checked)} className="accent-gold h-4 w-4" />
          </label>
        </div>
      </Card>

      {/* Clés API exchanges */}
      <Card title="Clés API exchanges">
        <div className="space-y-3">
          {(['binance', 'coinbase'] as const).map((provider) => (
            <div key={provider} className="flex items-center justify-between rounded-lg bg-surface-light/50 p-3">
              <div className="flex items-center gap-3">
                <KeyRound className="h-4 w-4 text-gold" />
                <span className="text-sm text-white capitalize">{provider}</span>
              </div>
              <button onClick={() => setModalOpen(provider)} className="text-danger hover:text-danger/80">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <p className="text-xs text-muted mt-2">
            Les clés API sont chiffrées et ne sont jamais utilisées pour des retraits.
          </p>
        </div>
      </Card>

      <Modal
        isOpen={modalOpen !== null}
        onClose={() => setModalOpen(null)}
        title="Supprimer la clé API"
        onConfirm={() => modalOpen && handleRemoveKey(modalOpen)}
        confirmLabel="Supprimer"
      >
        Êtes-vous sûr de vouloir supprimer cette clé API ? Cette action est irréversible.
      </Modal>
    </div>
  );
}
