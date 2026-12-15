import { useEffect } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import type { Product } from '../types/product';
import { formatPriceMAD } from '../utils/productUtils';

interface DeleteConfirmModalProps {
  product: Product | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export function DeleteConfirmModal({
  product,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, isDeleting, onCancel]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={() => {
        if (!isDeleting) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Fermer"
            className="w-10 h-10 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-xl sm:rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <X className="w-5 h-5 sm:w-4 sm:h-4" aria-hidden="true" />
          </button>
        </div>

        <h2 id="delete-modal-title" className="mt-4 text-lg font-bold text-slate-900">
          Supprimer ce produit ?
        </h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Vous êtes sur le point de supprimer{' '}
          <span className="font-semibold text-slate-900">{product.name}</span> (
          <span className="font-mono tabular-nums">{formatPriceMAD(product.price)}</span>). Cette
          action est définitive.
        </p>

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="h-12 sm:h-11 px-4 rounded-xl sm:rounded-lg border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.98] sm:active:scale-100 text-base sm:text-sm font-medium text-slate-700 disabled:opacity-50 transition-[colors,transform] duration-150"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="h-12 sm:h-11 px-5 rounded-xl sm:rounded-lg bg-red-600 hover:bg-red-700 active:scale-[0.98] sm:active:scale-100 text-base sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2 disabled:opacity-60 transition-[colors,transform] duration-150 whitespace-nowrap"
          >
            {isDeleting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{isDeleting ? 'Suppression...' : 'Confirmer la suppression'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
