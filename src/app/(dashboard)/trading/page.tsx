'use client';

import { useEffect, useState } from 'react';
import type { UTCTimestamp } from 'lightweight-charts';
import { Card } from '@/components/ui/Card';
import { CandlestickChart } from '@/components/charts/CandlestickChart';
import { OrderForm } from '@/components/forms/OrderForm';
import { useTradingStore } from '@/stores/useTradingStore';
import { BinanceSocket } from '@/lib/websocket';
import { formatCurrency } from '@/lib/utils';

// Données de démonstration pour le graphique en chandeliers
const mockCandles = Array.from({ length: 60 }, (_, i) => {
  const base = 64000 + Math.sin(i / 5) * 1200;
  const open = base + Math.random() * 200;
  const close = base + Math.random() * 200 - 100;
  return {
    time: (Math.floor(Date.now() / 1000) - (60 - i) * 3600) as UTCTimestamp,
    open,
    high: Math.max(open, close) + Math.random() * 100,
    low: Math.min(open, close) - Math.random() * 100,
    close,
  };
});

const mockOrderBook = {
  asks: Array.from({ length: 8 }, (_, i) => ({ price: 64250 + i * 15, amount: Math.random() * 2, total: 0 })),
  bids: Array.from({ length: 8 }, (_, i) => ({ price: 64200 - i * 15, amount: Math.random() * 2, total: 0 })),
};

const PAIRS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT'];

export default function TradingPage() {
  const { selectedSymbol, setSelectedSymbol, livePrice, priceChangePercent, updatePrice } = useTradingStore();
  const [activeIndicators, setActiveIndicators] = useState<string[]>(['RSI']);

  // Connexion au flux de prix Binance en temps réel pour la paire sélectionnée
  useEffect(() => {
    const socket = new BinanceSocket([selectedSymbol.toLowerCase()]);
    socket.connect();
    const unsubscribe = socket.subscribe((tick) => {
      if (tick.symbol === selectedSymbol) updatePrice(tick.price, tick.changePercent);
    });
    return () => {
      unsubscribe();
      socket.disconnect();
    };
  }, [selectedSymbol, updatePrice]);

  const toggleIndicator = (name: string) => {
    setActiveIndicators((prev) => (prev.includes(name) ? prev.filter((i) => i !== name) : [...prev, name]));
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
      <div className="xl:col-span-3 space-y-6">
        {/* Sélecteur de paire et prix live */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2">
              {PAIRS.map((pair) => (
                <button
                  key={pair}
                  onClick={() => setSelectedSymbol(pair)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                    selectedSymbol === pair ? 'bg-gold text-black' : 'bg-surface-light text-muted'
                  }`}
                >
                  {pair.replace('USDT', '/USDT')}
                </button>
              ))}
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-white">
                {livePrice ? formatCurrency(livePrice) : 'Connexion...'}
              </p>
              <p className={priceChangePercent >= 0 ? 'text-success text-sm' : 'text-danger text-sm'}>
                {priceChangePercent >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%
              </p>
            </div>
          </div>
        </Card>

        {/* Graphique en chandeliers avec indicateurs */}
        <Card
          title="Graphique"
          actions={
            <div className="flex gap-2">
              {['RSI', 'MACD', 'Bollinger'].map((ind) => (
                <button
                  key={ind}
                  onClick={() => toggleIndicator(ind)}
                  className={`rounded px-2 py-1 text-xs ${
                    activeIndicators.includes(ind) ? 'bg-gold/20 text-gold' : 'bg-surface-light text-muted'
                  }`}
                >
                  {ind}
                </button>
              ))}
            </div>
          }
        >
          <CandlestickChart data={mockCandles} height={450} />
          {/* Note: les indicateurs RSI/MACD/Bollinger sont calculés côté serveur
              (ou via une lib comme technicalindicators) et ajoutés comme séries
              supplémentaires sur ce même chart via chart.addLineSeries(). */}
        </Card>

        {/* Carnet d'ordres */}
        <Card title="Carnet d'ordres">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted mb-2">Prix / Montant (Vente)</p>
              {mockOrderBook.asks.map((ask, i) => (
                <div key={i} className="flex justify-between py-1 text-danger">
                  <span>{ask.price.toFixed(2)}</span>
                  <span>{ask.amount.toFixed(4)}</span>
                </div>
              ))}
            </div>
            <div>
              <p className="text-muted mb-2">Prix / Montant (Achat)</p>
              {mockOrderBook.bids.map((bid, i) => (
                <div key={i} className="flex justify-between py-1 text-success">
                  <span>{bid.price.toFixed(2)}</span>
                  <span>{bid.amount.toFixed(4)}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Panneau d'ordre */}
      <div className="xl:col-span-1">
        <Card title="Passer un ordre" className="sticky top-6">
          <OrderForm />
        </Card>
      </div>
    </div>
  );
}