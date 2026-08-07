'use client';

import { useEffect, useRef, useState } from 'react';
import { BinanceSocket, TickerUpdate } from '@/lib/websocket';

// Hook custom : abonne un composant au flux de prix Binance
// pour une liste de symboles donnée, avec nettoyage automatique.
export function usePriceFeed(symbols: string[]) {
  const [prices, setPrices] = useState<Record<string, TickerUpdate>>({});
  const socketRef = useRef<BinanceSocket | null>(null);

  useEffect(() => {
    const socket = new BinanceSocket(symbols.map((s) => s.toLowerCase()));
    socketRef.current = socket;
    socket.connect();

    const unsubscribe = socket.subscribe((tick) => {
      setPrices((prev) => ({ ...prev, [tick.symbol]: tick }));
    });

    return () => {
      unsubscribe();
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbols.join(',')]);

  return prices;
}
