import { create } from 'zustand';
import type { Signal } from '@/types';

// Store global Zustand : centralise l'état lié au trading en temps réel
// (paire sélectionnée, dernier prix, signaux reçus via WebSocket).
interface TradingState {
  selectedSymbol: string;
  livePrice: number | null;
  priceChangePercent: number;
  signals: Signal[];
  setSelectedSymbol: (symbol: string) => void;
  updatePrice: (price: number, changePercent: number) => void;
  addSignal: (signal: Signal) => void;
}

export const useTradingStore = create<TradingState>((set) => ({
  selectedSymbol: 'BTCUSDT',
  livePrice: null,
  priceChangePercent: 0,
  signals: [],

  setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),

  updatePrice: (price, changePercent) =>
    set({ livePrice: price, priceChangePercent: changePercent }),

  addSignal: (signal) =>
    set((state) => ({ signals: [signal, ...state.signals].slice(0, 20) })),
}));
