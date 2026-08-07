import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// Loader circulaire simple
export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('h-5 w-5 animate-spin text-gold', className)} />;
}

// Skeleton loading pour les cartes en cours de chargement
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-surface-light', className)} />;
}
