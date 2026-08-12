import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Fusionne intelligemment les classes Tailwind (évite les conflits)
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Formate un nombre en devise (EUR par défaut)
export function formatCurrency(value: number, currency = 'EUR') {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(value);
}

// Formate un pourcentage avec signe (+/-)
export function formatPercent(value: number) {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}
