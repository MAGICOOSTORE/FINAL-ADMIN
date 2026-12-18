/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, PackageOpen, Plus, RefreshCw } from 'lucide-react';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { FilterBar } from './components/FilterBar';
import { Header } from './components/Header';
import { PackPriceCard } from './components/PackPriceCard';
import { PinLoginScreen } from './components/PinLoginScreen';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { ToastContainer } from './components/ToastContainer';
import { WelcomeSplash } from './components/WelcomeSplash';
import { fetchPackPrice, fetchProducts, mutateProduct, updatePackPrice } from './services/api';
import type { Product, ProductMutationPayload, ToastMessage, ToastType } from './types/product';
import {
  SESSION_AUTH_KEY,
  buildDeletePayload,
  buildQuickPromoTogglePayload,
  extractCategories,
  filterProducts,
} from './utils/productUtils';

function ProductSkeletonGrid() {
  return (
    <div
      aria-label="Chargement des produits"
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5"
    >
      {Array.from({ length: 8 }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
        >
          <div className="aspect-square sm:aspect-[4/3] bg-slate-200/70" />
          <div className="p-4 space-y-3">
            <div className="h-3 w-24 bg-slate-200 rounded" />
            <div className="h-4 w-3/4 bg-slate-200 rounded" />
            <div className="h-5 w-20 bg-slate-200 rounded" />
            <div className="h-3 w-full bg-slate-100 rounded" />
            <div className="pt-2 flex gap-2">
              <div className="h-10 flex-1 bg-slate-100 rounded-lg" />
              <div className="h-10 flex-1 bg-slate-100 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [showWelcome, setShowWelcome] = useState<boolean>(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [togglingPromoIds, setTogglingPromoIds] = useState<Record<string, boolean>>({});
  const [packPrice, setPackPrice] = useState<number | null>(null);
  const [isLoadingPackPrice, setIsLoadingPackPrice] = useState(false);
  const [packPriceLoadError, setPackPriceLoadError] = useState<string | null>(null);
  const [isSavingPackPrice, setIsSavingPackPrice] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastType, message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const loadPackPrice = useCallback(async () => {
    setIsLoadingPackPrice(true);
    setPackPriceLoadError(null);
    try {
      const price = await fetchPackPrice();
      setPackPrice(price);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load pack price.';
      setPackPriceLoadError(message);
    } finally {
      setIsLoadingPackPrice(false);
    }
  }, []);

  const loadProducts = useCallback(async (showSuccessToast = false) => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const items = await fetchProducts();
      setProducts(items);
      if (showSuccessToast) {
        addToast('success', 'Catalogue actualisé.');
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Impossible de charger les produits depuis le serveur.';
      setFetchError(message);
      addToast('error', message);
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    if (isAuthenticated) {
      loadProducts(false);
      loadPackPrice();
    }
  }, [isAuthenticated, loadProducts, loadPackPrice]);

  const handleDismissWelcome = useCallback(() => {
    setShowWelcome(false);
  }, []);

  const handleLoginSuccess = () => {
    try {
      sessionStorage.setItem(SESSION_AUTH_KEY, 'true');
    } catch {
      // Ignore storage quota errors
    }
    setIsAuthenticated(true);
    addToast('success', 'Welcome Boss !');
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(SESSION_AUTH_KEY);
    } catch {
      // Ignore storage errors
    }
    setIsAuthenticated(false);
    setProducts([]);
    setPackPrice(null);
    setPackPriceLoadError(null);
    setSearchQuery('');
    setSelectedCategory('Tous');
  };

  const categories = useMemo(() => extractCategories(products), [products]);

  const filteredProducts = useMemo(
    () => filterProducts(products, searchQuery, selectedCategory),
    [products, searchQuery, selectedCategory]
  );

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditModal = (product: Product) => {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  const handleProductSubmit = async (payload: ProductMutationPayload) => {
    setIsSubmitting(true);
    try {
      await mutateProduct(payload);
      setIsProductModalOpen(false);
      setEditingProduct(null);
      addToast(
        'success',
        payload.action === 'add'
          ? 'Produit ajouté avec succès.'
          : 'Produit modifié avec succès.'
      );
      await loadProducts(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Une erreur est survenue lors de l’enregistrement.';
      addToast('error', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    setIsDeleting(true);
    try {
      await mutateProduct(buildDeletePayload(deletingProduct.id));
      setDeletingProduct(null);
      addToast('success', 'Produit supprimé avec succès.');
      await loadProducts(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Impossible de supprimer ce produit.';
      addToast('error', message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleTogglePromo = async (product: Product) => {
    const nextIsPromo = !product.isPromo;
    if (nextIsPromo && product.promoPrice === null) {
      setEditingProduct({ ...product, isPromo: true });
      setIsProductModalOpen(true);
      addToast('info', 'Veuillez définir un prix promotionnel pour activer la promotion.');
      return;
    }

    setTogglingPromoIds((prev) => ({ ...prev, [product.id]: true }));
    try {
      await mutateProduct(buildQuickPromoTogglePayload(product));
      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id ? { ...item, isPromo: nextIsPromo } : item
        )
      );
      addToast(
        'success',
        nextIsPromo
          ? `Promotion activée pour « ${product.name} ».`
          : `Promotion désactivée pour « ${product.name} ».`
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Impossible de mettre à jour le statut promotionnel.';
      addToast('error', message);
    } finally {
      setTogglingPromoIds((prev) => {
        const next = { ...prev };
        delete next[product.id];
        return next;
      });
    }
  };

  const handleSavePackPrice = useCallback(
    async (nextPrice: number): Promise<boolean> => {
      setIsSavingPackPrice(true);
      try {
        await updatePackPrice(Number(nextPrice));
        setPackPrice(Number(nextPrice));
        setPackPriceLoadError(null);
        addToast('success', `3-Accessory Pack Price updated to ${Number(nextPrice)} DH.`);
        return true;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to save the 3-Accessory Pack Price.';
        addToast('error', message);
        return false;
      } finally {
        setIsSavingPackPrice(false);
      }
    },
    [addToast]
  );

  if (!isAuthenticated) {
    return (
      <>
        <WelcomeSplash isVisible={showWelcome} onComplete={handleDismissWelcome} />
        <PinLoginScreen onSuccess={handleLoginSuccess} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (isProductModalOpen) {
    return (
      <>
        <WelcomeSplash isVisible={showWelcome} onComplete={handleDismissWelcome} />
        <ProductModal
          isOpen={isProductModalOpen}
          editingProduct={editingProduct}
          availableCategories={categories}
          isSubmitting={isSubmitting}
          onClose={() => {
            setIsProductModalOpen(false);
            setEditingProduct(null);
          }}
          onSubmit={handleProductSubmit}
          onErrorToast={(msg) => addToast('error', msg)}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <WelcomeSplash isVisible={showWelcome} onComplete={handleDismissWelcome} />
      <Header
        totalProducts={products.length}
        isLoading={isLoading}
        onRefresh={() => {
          loadProducts(true);
          loadPackPrice();
        }}
        onAddProduct={handleOpenAddModal}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <PackPriceCard
          currentPrice={packPrice}
          isLoading={isLoadingPackPrice}
          isSaving={isSavingPackPrice}
          loadError={packPriceLoadError}
          onSave={handleSavePackPrice}
        />

        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          categories={categories}
          filteredCount={filteredProducts.length}
          totalCount={products.length}
        />

        {isLoading && products.length === 0 ? (
          <ProductSkeletonGrid />
        ) : fetchError && products.length === 0 ? (
          <div className="bg-white border border-red-200 rounded-xl p-8 text-center max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Impossible de charger le catalogue
            </h2>
            <p className="mt-2 text-sm text-slate-600">{fetchError}</p>
            <button
              type="button"
              onClick={() => loadProducts(false)}
              className="mt-5 h-11 px-5 rounded-lg bg-slate-900 hover:bg-slate-800 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Réessayer</span>
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <PackageOpen className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-bold text-slate-900">
              {products.length === 0
                ? 'Aucun produit dans votre boutique'
                : 'Aucun produit ne correspond à votre recherche'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
              {products.length === 0
                ? 'Commencez par ajouter votre premier article avec photos et tarif.'
                : 'Modifiez votre recherche ou réinitialisez le filtre de catégorie.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {products.length === 0 ? (
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="h-10 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-sm font-semibold text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Ajouter un produit</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('Tous');
                  }}
                  className="h-10 px-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
                >
                  Réinitialiser les filtres
                </button>
              )}
            </div>
          </div>
        ) : (
          <section aria-label="Liste des produits">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isTogglingPromo={Boolean(togglingPromoIds[product.id])}
                  onEdit={handleOpenEditModal}
                  onDelete={setDeletingProduct}
                  onTogglePromo={handleTogglePromo}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <DeleteConfirmModal
        product={deletingProduct}
        isDeleting={isDeleting}
        onCancel={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
