import { LogOut, Package, Plus, RefreshCw } from 'lucide-react';

interface HeaderProps {
  totalProducts: number;
  isLoading: boolean;
  onRefresh: () => void;
  onAddProduct: () => void;
  onLogout: () => void;
}

export function Header({
  totalProducts,
  isLoading,
  onRefresh,
  onAddProduct,
  onLogout,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
          <div
            aria-hidden="true"
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-red-600/20 select-none"
          >
            <span className="text-sm sm:text-base font-extrabold tracking-tight leading-none">
              M
            </span>
          </div>

          <div className="min-w-0 flex flex-col">
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
              <h1 className="text-[15px] sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap leading-tight">
                <span className="sm:hidden">Magicoo Store</span>
                <span className="hidden sm:inline">Magicoo Store - Admin</span>
              </h1>
              <span
                data-testid="total-products-badge"
                className="inline-flex items-center gap-1 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md bg-slate-100/90 border border-slate-200/80 text-[11px] sm:text-xs font-semibold text-slate-700 tabular-nums whitespace-nowrap shrink-0"
              >
                <Package className="hidden sm:inline w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
                <span>{totalProducts}</span>
                <span className="hidden sm:inline font-medium text-slate-600">
                  {totalProducts > 1 ? 'produits' : 'produit'}
                </span>
              </span>
            </div>
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 leading-none mt-0.5 truncate">
              Gestion du catalogue
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            aria-label="Actualiser le catalogue"
            title="Actualiser le catalogue"
            className="inline-flex items-center justify-center gap-2 h-10 w-10 sm:w-auto sm:px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 active:scale-[0.97] sm:active:scale-100 text-sm font-medium text-slate-700 disabled:opacity-60 transition-[colors,transform] duration-150 whitespace-nowrap shrink-0 shadow-2xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <RefreshCw
              className={`w-4 h-4 text-slate-600 ${isLoading ? 'animate-spin text-red-600' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Actualiser</span>
          </button>

          <button
            type="button"
            onClick={onAddProduct}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-3 sm:px-4 rounded-lg bg-slate-900 hover:bg-slate-800 active:scale-[0.97] sm:active:scale-100 text-[13px] sm:text-sm font-semibold text-white transition-[colors,transform] duration-150 whitespace-nowrap shrink-0 shadow-sm shadow-slate-900/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <Plus className="w-4 h-4 text-red-400 sm:text-white shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Ajouter un produit</span>
            <span className="sm:hidden">Ajouter</span>
          </button>

          <div className="hidden sm:block h-6 w-px bg-slate-200 mx-0.5" aria-hidden="true" />

          <button
            type="button"
            onClick={onLogout}
            aria-label="Déconnexion"
            title="Déconnexion"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-600 active:scale-[0.97] sm:active:scale-100 text-slate-500 transition-[colors,transform] duration-150 shrink-0 shadow-2xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
