import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// GET /api/signals — dernier instantané des signaux automatiques.
// Le flux temps réel des signaux est délivré côté client via WebSocket
// (voir src/lib/websocket.ts) ; cette route sert de fallback / valeur initiale
// pour l'hydratation du widget "Signaux Automatiques" du dashboard.
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  // Dans une implémentation réelle : calcul des signaux à partir
  // d'indicateurs techniques (RSI, MACD, croisements de moyennes mobiles)
  // sur les données de marché récentes, potentiellement mis en cache (Redis).
  const signals = [
    { id: '1', symbol: 'BTC/USDT', action: 'BUY', confidence: 82, timestamp: Date.now() },
    { id: '2', symbol: 'ETH/USDT', action: 'HOLD', confidence: 55, timestamp: Date.now() },
    { id: '3', symbol: 'SOL/USDT', action: 'SELL', confidence: 71, timestamp: Date.now() },
  ];

  return NextResponse.json(signals);
}
