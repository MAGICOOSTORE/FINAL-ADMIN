import { useEffect, useState } from 'react';
import { ImageOff, Loader2, Pencil, Trash2 } from 'lucide-react';
import type { Product } from '../types/product';
import { formatPriceMAD, formatPromoEndDateDisplay, parseImageUrls } from '../utils/productUtils';

interface ProductCardProps {
  product: Product;
  isTogglingPromo?: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onTogglePromo: (product: Product) => void;
}

export function ProductCard({
  product,
  isTogglingPromo = false,
  onEdit,
  onDelete,
  onTogglePromo,
}: ProductCardProps) {
  const imageUrls = parseImageUrls(product.image_url);
  const firstImageUrl = imageUrls[0] ?? null;
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [firstImageUrl]);

  const showImage = Boolean(firstImageUrl) && !imageFailed;
  const hasPromoPrice = product.isPromo && product.promoPrice !== null;
  const promoEndDisplay = product.isPromo ? formatPromoEndDateDisplay(product.promoEndDate) : '';

  return (
    <article
      data-testid="product-card"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-colors hover:border-slate-300"
    >
      <div className="relative aspect-square sm:aspect-[4/3] bg-slate-100 border-b border-slate-100 overflow-hidden">
        {showImage ? (
          <img
            src={firstImageUrl!}
            alt={product.name || 'Image du produit'}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 text-center bg-gradient-to-br from-slate-100 to-slate-200/70 text-slate-400">
            <ImageOff className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />
            <span className="text-[11px] sm:text-xs font-medium text-slate-500 line-clamp-1">
              {product.name || 'Sans aperçu'}
            </span>
          </div>
        )}

        {(product.isPromo || product.eligibleForPack) && (
          <div className="absolute top-1.5 left-1.5 right-1.5 sm:top-2.5 sm:left-2.5 sm:right-2.5 flex flex-wrap items-center gap-1 sm:gap-1.5 pointer-events-none">
            {product.isPromo && (
              <span className="px-1.5 sm:px-2 py-0.5 rounded bg-red-600 text-white text-[10px] sm:text-[11px] font-bold tracking-wide uppercase shadow-xs">
                PROMO
              </span>
            )}
            {product.eligibleForPack && (
              <span
                data-testid="pack-badge"
                className="px-1.5 sm:px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] sm:text-[11px] font-bold tracking-wide uppercase shadow-xs"
              >
                PACK
              </span>
            )}
          </div>
        )}

        {imageUrls.length > 1 && (
          <span className="absolute bottom-1.5 right-1.5 sm:bottom-2.5 sm:right-2.5 px-1.5 sm:px-2 py-0.5 rounded bg-slate-900/75 text-white text-[10px] sm:text-[11px] font-medium tabular-nums">
            {imageUrls.length} photos
          </span>
        )}
      </div>

      <div className="p-2.5 sm:p-4 flex-1 flex flex-col min-w-0">
        <div className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs text-slate-500 min-h-[16px] sm:min-h-[18px] min-w-0">
          <span className="truncate">{product.category || 'Non classé'}</span>
          {product.sub_category && (
            <>
              <span aria-hidden="true" className="shrink-0">·</span>
              <span className="truncate">{product.sub_category}</span>
            </>
          )}
        </div>

        <h2 className="mt-1 sm:mt-1.5 text-[13px] sm:text-base font-semibold text-slate-900 line-clamp-2 leading-snug">
          {product.name}
        </h2>

        <div className="mt-1 sm:mt-1.5 flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
          {hasPromoPrice ? (
            <>
              <p className="text-sm sm:text-lg font-bold text-red-600 tabular-nums font-mono">
                {formatPriceMAD(product.promoPrice!)}
              </p>
              <p className="text-[11px] sm:text-xs font-medium text-slate-400 line-through tabular-nums font-mono">
                {formatPriceMAD(product.price)}
              </p>
            </>
          ) : (
            <p className="text-sm sm:text-lg font-bold text-slate-900 tabular-nums font-mono">
              {formatPriceMAD(product.price)}
            </p>
          )}
        </div>

        {promoEndDisplay && (
          <p className="mt-0.5 text-[10px] sm:text-[11px] font-medium text-red-600/90 truncate">
            Fin : {promoEndDisplay}
          </p>
        )}

        {product.description ? (
          <p className="hidden sm:line-clamp-2 mt-2 text-xs text-slate-600 leading-relaxed">
            {product.description}
          </p>
        ) : (
          <p className="hidden sm:block mt-2 text-xs text-slate-400 italic">Aucune description</p>
        )}

        <div className="mt-auto pt-2.5 sm:pt-3 space-y-2 sm:space-y-2.5">
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            <span
              className={`text-[11px] sm:text-xs font-semibold truncate ${
                product.isPromo ? 'text-red-600' : 'text-slate-600'
              }`}
            >
              En Promo
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={product.isPromo}
              aria-label={
                product.isPromo
                  ? `Désactiver la promotion pour ${product.name}`
                  : `Activer la promotion pour ${product.name}`
              }
              disabled={isTogglingPromo}
              onClick={() => onTogglePromo(product)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 disabled:opacity-60 disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 ${
                product.isPromo ? 'bg-red-600' : 'bg-slate-200 hover:bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none inline-flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-xs transition duration-200 ${
                  product.isPromo ? 'translate-x-5' : 'translate-x-0'
                }`}
              >
                {isTogglingPromo && (
                  <Loader2 className="w-3 h-3 animate-spin text-slate-500" aria-hidden="true" />
                )}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => onEdit(product)}
              aria-label={`Modifier ${product.name}`}
              className="flex-1 h-10 sm:h-10 px-2.5 sm:px-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.98] sm:active:scale-100 text-xs font-semibold text-slate-700 transition-[colors,transform] duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Modifier</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(product)}
              aria-label={`Supprimer ${product.name}`}
              className="w-10 h-10 sm:w-auto sm:flex-1 sm:px-3 shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50/50 hover:bg-red-50 active:scale-[0.98] sm:active:scale-100 text-xs font-semibold text-red-700 transition-[colors,transform] duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Supprimer</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
