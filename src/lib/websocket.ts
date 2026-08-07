// Client WebSocket pour le flux de prix Binance en temps réel.
// Utilisé côté client (hooks) pour alimenter les graphiques et
// les widgets de signaux.

export type TickerUpdate = {
  symbol: string;
  price: number;
  changePercent: number;
  timestamp: number;
};

type Listener = (data: TickerUpdate) => void;

const BINANCE_WS_URL = process.env.NEXT_PUBLIC_BINANCE_WS_URL ?? 'wss://stream.binance.com:9443/ws';

export class BinanceSocket {
  private ws: WebSocket | null = null;
  private listeners = new Set<Listener>();
  private symbols: string[];
  private reconnectDelay = 1000;

  constructor(symbols: string[] = ['btcusdt', 'ethusdt']) {
    this.symbols = symbols;
  }

  connect() {
    // Un flux combiné permet de suivre plusieurs paires sur une seule connexion
    const streams = this.symbols.map((s) => `${s}@ticker`).join('/');
    this.ws = new WebSocket(`${BINANCE_WS_URL}/${streams}`);

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const update: TickerUpdate = {
          symbol: data.s,
          price: parseFloat(data.c),
          changePercent: parseFloat(data.P),
          timestamp: data.E,
        };
        this.listeners.forEach((cb) => cb(update));
      } catch (err) {
        console.error('Erreur de parsing du flux Binance', err);
      }
    };

    this.ws.onclose = () => {
      // Reconnexion automatique avec backoff simple
      setTimeout(() => this.connect(), this.reconnectDelay);
      this.reconnectDelay = Math.min(this.reconnectDelay * 2, 30000);
    };

    this.ws.onopen = () => {
      this.reconnectDelay = 1000;
    };
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  disconnect() {
    this.ws?.close();
    this.ws = null;
  }
}
