'use client';

import { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  onConfirm?: () => void;
  confirmLabel?: string;
}

// Modale de confirmation générique, utilisée pour les actions sensibles
// (annulation d'ordre, suppression de clé API, etc.)
export function Modal({ isOpen, onClose, title, children, onConfirm, confirmLabel = 'Confirmer' }: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-glass"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">{title}</h2>
              <button onClick={onClose} className="text-muted hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="text-sm text-muted mb-6">{children}</div>
            {onConfirm && (
              <div className="flex justify-end gap-3">
                <Button variant="ghost" onClick={onClose}>Annuler</Button>
                <Button variant="primary" onClick={onConfirm}>{confirmLabel}</Button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
