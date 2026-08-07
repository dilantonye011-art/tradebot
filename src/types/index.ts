// Types partagés dans toute l'application

export type SignalAction = 'BUY' | 'SELL' | 'HOLD';

export interface Signal {
  id: string;
  symbol: string;
  action: SignalAction;
  confidence: number; // 0-100
  timestamp: number;
}

export interface Transaction {
  id: string;
  asset: string;
  type: 'BUY' | 'SELL';
  amount: number;
  price: number;
  total: number;
  status: 'PENDING' | 'FILLED' | 'CANCELLED' | 'FAILED';
  createdAt: string;
}

export interface Order {
  id: string;
  symbol: string;
  type: 'MARKET' | 'LIMIT' | 'STOP_LOSS';
  side: 'BUY' | 'SELL';
  amount: number;
  price?: number;
  stopPrice?: number;
  status: 'PENDING' | 'FILLED' | 'CANCELLED' | 'FAILED';
}

export interface PerformanceMetrics {
  roi: number;
  sharpeRatio: number;
  maxDrawdown: number;
}

export interface OrderBookEntry {
  price: number;
  amount: number;
  total: number;
}
