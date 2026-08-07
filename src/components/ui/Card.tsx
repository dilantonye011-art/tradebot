import { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  actions?: ReactNode;
}

// Carte avec effet glassmorphism, titre optionnel et zone d'actions
export function Card({ title, actions, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-surface/60 backdrop-blur-glass shadow-glass p-5',
        className
      )}
      {...props}
    >
      {(title || actions) && (
        <div className="flex items-center justify-between mb-4">
          {title && <h3 className="text-sm font-medium text-muted uppercase tracking-wide">{title}</h3>}
          {actions}
        </div>
      )}
      {children}
    </div>
  );
}
