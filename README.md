# TradeBot

Plateforme de trading professionnelle construite avec Next.js 14 (App Router), TypeScript, Prisma et NextAuth.

## Choix d'architecture

- **App Router + Route Groups** : `(auth)` regroupe les pages publiques de connexion/inscription sans préfixe d'URL, `(dashboard)` regroupe les pages protégées qui partagent le même layout (Sidebar + Header). Le `middleware.ts` protège ces routes via `withAuth`.
- **Server Components par défaut** : les pages sont des Server Components sauf quand elles ont besoin d'interactivité (formulaires, graphiques, WebSocket) — ces composants sont explicitement marqués `'use client'`.
- **Zustand plutôt que Context/Redux** : état global léger (paire sélectionnée, prix en direct, signaux) sans le boilerplate de Redux, avec un store unique `useTradingStore`.
- **Validation Zod côté client ET serveur** : chaque formulaire valide localement pour l'UX, et chaque route API revalide les mêmes règles — le client ne doit jamais être une source de confiance unique.
- **Prisma + PostgreSQL** : schéma relationnel avec `User`, `Order`, `Transaction`, `BalanceSnapshot`, `ExchangeApiKey`, compatible avec l'adaptateur Prisma de NextAuth.
- **WebSocket Binance côté client** : `src/lib/websocket.ts` encapsule la connexion avec reconnexion automatique (backoff exponentiel), consommée via le hook `usePriceFeed`.
- **Lightweight Charts (TradingView)** : léger et performant pour les graphiques temps réel, contrairement à des libs plus lourdes comme Chart.js pour ce cas d'usage.

## Démarrage

```bash
npm install
cp .env.example .env       # renseigner DATABASE_URL, NEXTAUTH_SECRET, etc.
npx prisma migrate dev     # crée les tables
npx prisma generate
npm run dev
```

## Structure du projet

```
src/
├── app/
│   ├── (auth)/           # login, register — pages publiques
│   ├── (dashboard)/      # dashboard, trading, history, settings — protégées
│   ├── api/               # routes API (auth, user, transactions, orders, signals)
│   └── layout.tsx
├── components/
│   ├── ui/                # Button, Card, Modal, Table, Toast, Spinner
│   ├── charts/             # PriceChart, CandlestickChart (Lightweight Charts)
│   ├── forms/              # LoginForm, OrderForm
│   ├── layout/              # Sidebar, Header, Footer
│   └── providers/           # AuthProvider (SessionProvider NextAuth)
├── lib/                     # db.ts (Prisma), auth.ts (NextAuth), websocket.ts, utils.ts, rate-limit.ts
├── stores/                  # useTradingStore (Zustand)
├── hooks/                   # usePriceFeed, useDebounce
├── types/                   # types partagés
prisma/
└── schema.prisma
```

## Points à compléter avant la production

- Chiffrement réel des clés API exchange (actuellement stockées en base — à chiffrer avec une clé KMS avant écriture).
- Rate limiting en mémoire (`src/lib/rate-limit.ts`) à remplacer par Upstash Redis en environnement serverless multi-instance.
- Calcul réel des indicateurs techniques (RSI, MACD, Bollinger) côté serveur, ex. avec la librairie `technicalindicators`.
- Intégration effective de l'API CoinGecko pour les données de marché historiques.
- Tests (unitaires sur les routes API, end-to-end sur les parcours critiques : connexion, passage d'ordre).

## Avertissement

Les signaux fournis par cette application ne constituent pas des conseils en investissement. Le trading de cryptomonnaies comporte des risques significatifs de perte en capital.
