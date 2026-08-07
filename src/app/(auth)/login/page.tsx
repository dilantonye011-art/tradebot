import Link from 'next/link';
import { LoginForm } from '@/components/forms/LoginForm';

// Page de connexion — design épuré avec dégradé, disclaimer réglementaire
export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-surface to-background px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">Bienvenue sur TradeBot</h1>
          <p className="text-sm text-muted mt-2">Connectez-vous pour accéder à votre tableau de bord</p>
        </div>

        <div className="rounded-xl border border-border bg-surface/60 backdrop-blur-glass shadow-glass p-6">
          <LoginForm />
        </div>

        <p className="text-center text-sm text-muted mt-6">
          Pas encore de compte ?{' '}
          <Link href="/register" className="text-gold hover:underline">
            Inscrivez-vous
          </Link>
        </p>

        <p className="text-center text-xs text-muted/70 mt-6 leading-relaxed">
          Les signaux fournis ne constituent pas des conseils en investissement.
          Le trading de cryptomonnaies comporte des risques de perte en capital.
        </p>
      </div>
    </div>
  );
}
