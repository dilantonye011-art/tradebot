import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import './globals.css';
import { ToastProvider } from '@/components/ui/Toast';
import { AuthProvider } from '@/components/providers/AuthProvider';

export const metadata: Metadata = {
  title: 'TradeBot — Plateforme de trading',
  description: 'Plateforme de trading professionnelle avec signaux automatiques',
};

// Layout racine : police Geist, thème sombre, providers globaux
// (session NextAuth + notifications toast)
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={GeistSans.className}>
      <body className="bg-background text-white antialiased">
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
