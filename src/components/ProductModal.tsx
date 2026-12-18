import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowLeft, ImagePlus, Loader2, Tag, Trash2, X } from 'lucide-react';
import type { ImageUploadItem, Product, ProductMutationPayload } from '../types/product';
import { compressImageFile } from '../utils/imageCompression';
import {
  DEFAULT_CATEGORY_SUGGESTIONS,
  buildAddPayload,
  buildEditPayload,
  formatDateTimeLocalValue,
  hasCategory,
  mergeFilterCategories,
  parseImageUrls,
  toggleCategorySelection,
  validateProductForm,
  type ProductFormErrors,
  type ProductFormValues,
} from '../utils/productUtils';

interface ProductModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  availableCategories: string[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: ProductMutationPayload) => Promise<void>;
  onErrorToast: (message: string) => void;
}

const SUB_CATEGORY_SUGGESTIONS = ['watches', 'glasses', 'ceintures', 'bags', 'shoes', 'perfumes'];

export function ProductModal({
  isOpen,
  editingProduct,
  availableCategories,
  isSubmitting,
  onClose,
  onSubmit,
  onErrorToast,
}: ProductModalProps) {
  const isEditing = Boolean(editingProduct);

  const [values, setValues] = useState<ProductFormValues>({
    name: '',
    price: '',
    category: '',
    sub_category: '',
    description: '',
    isPromo: false,
    promoPrice: '',
    promoEndDate: '',
    eligibleForPack: false,
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<ImageUploadItem[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (editingProduct) {
      setValues({
        name: editingProduct.name,
        price: String(editingProduct.price),
        category: editingProduct.category,
        sub_category: editingProduct.sub_category,
        description: editingProduct.description,
        isPromo: Boolean(editingProduct.isPromo),
        promoPrice:
          editingProduct.promoPrice !== null && editingProduct.promoPrice !== undefined
            ? String(editingProduct.promoPrice)
            : '',
        promoEndDate: formatDateTimeLocalValue(editingProduct.promoEndDate),
        eligibleForPack: Boolean(editingProduct.eligibleForPack),
      });
      setExistingImages(parseImageUrls(editingProduct.image_url));
    } else {
      setValues({
        name: '',
        price: '',
        category: '',
        sub_category: '',
        description: '',
        isPromo: false,
        promoPrice: '',
        promoEndDate: '',
        eligibleForPack: false,
      });
      setExistingImages([]);
    }
    setNewImages([]);
    setIsCompressing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [isOpen, editingProduct]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting && !isCompressing) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, isCompressing, onClose]);

  if (!isOpen) return null;

  const totalImagesCount = existingImages.length + newImages.length;

  const categorySuggestions = mergeFilterCategories(
    [...DEFAULT_CATEGORY_SUGGESTIONS],
    availableCategories.filter((cat) => {
      const normalized = cat.trim().toLocaleUpperCase('fr');
      return (
        Boolean(normalized) &&
        normalized !== 'PROMOTION' &&
        normalized !== 'PROMO' &&
        normalized !== 'ACCESSOIRES'
      );
    })
  );

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (selectedFiles.length === 0) return;

    setIsCompressing(true);
    const compressed: ImageUploadItem[] = [];
    let failedCount = 0;

    try {
      for (const file of selectedFiles) {
        if (file.type && !file.type.startsWith('image/')) {
          failedCount += 1;
          continue;
        }
        try {
          const item = await compressImageFile(file);
          compressed.push(item);
        } catch {
          failedCount += 1;
        }
      }

      if (compressed.length > 0) {
        setNewImages((prev) => [...prev, ...compressed]);
      }

      if (failedCount > 0) {
        onErrorToast(
          failedCount === 1
            ? 'Une image n’a pas pu être traitée et a été ignorée.'
            : `${failedCount} images n’ont pas pu être traitées et ont été ignorées.`
        );
      }
    } finally {
      setIsCompressing(false);
    }
  };

  const handleRemoveExistingImage = (indexToRemove: number) => {
    setExistingImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleRemoveNewImage = (indexToRemove: number) => {
    setNewImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isCompressing) return;

    const validationErrors = validateProductForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = editingProduct
      ? buildEditPayload(editingProduct.id, values, existingImages, newImages)
      : buildAddPayload(values, newImages);

    await onSubmit(payload);
  };

  const busy = isSubmitting || isCompressing;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              aria-label="Retour au catalogue"
              className="inline-flex items-center justify-center gap-1.5 h-11 sm:h-10 px-3 sm:px-3.5 rounded-xl sm:rounded-lg border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.97] sm:active:scale-100 text-sm font-medium text-slate-700 disabled:opacity-50 transition-[colors,transform] duration-150 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Retour</span>
            </button>
            <h1 id="product-page-title" className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
              {isEditing ? 'Modifier le produit' : 'Ajouter un produit'}
            </h1>
          </div>
          <span className="hidden sm:inline text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
            Magicoo Store - Admin
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <form onSubmit={handleFormSubmit} className="flex flex-col" noValidate>
            <div className="p-5 sm:p-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            <div className="sm:col-span-2">
              <label htmlFor="product-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                Nom du produit <span className="text-red-600">*</span>
              </label>
              <input
                id="product-name"
                type="text"
                required
                value={values.name}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, name: e.target.value }));
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Ex : Montre Chronographe Acier"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'product-name-error' : undefined}
                className="w-full h-12 sm:h-11 px-3.5 rounded-xl sm:rounded-lg bg-white border border-slate-300 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
              {errors.name && (
                <p id="product-name-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="product-price" className="block text-sm font-medium text-slate-700 mb-1.5">
                Prix (MAD / DH) <span className="text-red-600">*</span>
              </label>
              <input
                id="product-price"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                required
                value={values.price}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, price: e.target.value }));
                  if (errors.price) setErrors((prev) => ({ ...prev, price: undefined }));
                }}
                placeholder="Ex : 299"
                aria-invalid={Boolean(errors.price)}
                aria-describedby={errors.price ? 'product-price-error' : undefined}
                className="w-full h-12 sm:h-11 px-3.5 rounded-xl sm:rounded-lg bg-white border border-slate-300 text-base sm:text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
              {errors.price && (
                <p id="product-price-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.price}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="product-sub-category" className="block text-sm font-medium text-slate-700 mb-1.5">
                Sous-catégorie
              </label>
              <input
                id="product-sub-category"
                type="text"
                list="sub-category-suggestions"
                value={values.sub_category}
                onChange={(e) => setValues((prev) => ({ ...prev, sub_category: e.target.value }))}
                placeholder="Ex : watches, glasses, ceintures..."
                className="w-full h-12 sm:h-11 px-3.5 rounded-xl sm:rounded-lg bg-white border border-slate-300 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
              <datalist id="sub-category-suggestions">
                {SUB_CATEGORY_SUGGESTIONS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="product-category" className="block text-sm font-medium text-slate-700">
                  Catégorie
                </label>
                <span className="text-xs text-slate-500">
                  Sélection multiple possible
                </span>
              </div>
              <input
                id="product-category"
                type="text"
                list="category-suggestions"
                value={values.category}
                onChange={(e) => setValues((prev) => ({ ...prev, category: e.target.value }))}
                placeholder="Ex : HOMMES, FEMMES"
                className="w-full h-12 sm:h-11 px-3.5 rounded-xl sm:rounded-lg bg-white border border-slate-300 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
              <datalist id="category-suggestions">
                {categorySuggestions.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
              <div className="mt-2.5 sm:mt-2 flex flex-wrap gap-2 sm:gap-1.5" role="group" aria-label="Catégories (sélection multiple)">
                {categorySuggestions.map((cat) => {
                  const selected = hasCategory(values.category, cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setValues((prev) => ({
                          ...prev,
                          category: toggleCategorySelection(prev.category, cat),
                        }))
                      }
                      className={`min-h-[44px] sm:min-h-0 px-3.5 py-2 sm:px-2.5 sm:py-1 rounded-xl sm:rounded-md text-[13px] sm:text-xs font-medium border transition-[colors,transform] duration-150 active:scale-[0.97] sm:active:scale-100 ${
                        selected
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="product-description" className="block text-sm font-medium text-slate-700 mb-1.5">
                Description
              </label>
              <textarea
                id="product-description"
                rows={3}
                value={values.description}
                onChange={(e) => setValues((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Détails, matières, dimensions ou conseils d'entretien..."
                className="w-full p-3.5 rounded-xl sm:rounded-lg bg-white border border-slate-300 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 resize-y"
              />
            </div>

            <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      values.isPromo ? 'bg-red-600 text-white' : 'bg-white border border-slate-200 text-slate-500'
                    }`}
                  >
                    <Tag className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <label
                      htmlFor="product-is-promo"
                      className="block text-sm font-semibold text-slate-900 cursor-pointer"
                    >
                      Active Promotion (En Promo)
                    </label>
                    <p className="text-xs text-slate-500">
                      Afficher un tarif promotionnel et une date de fin optionnelle.
                    </p>
                  </div>
                </div>

                <button
                  id="product-is-promo"
                  type="button"
                  role="switch"
                  aria-checked={values.isPromo}
                  onClick={() => {
                    setValues((prev) => ({ ...prev, isPromo: !prev.isPromo }));
                    if (errors.promoPrice) {
                      setErrors((prev) => ({ ...prev, promoPrice: undefined }));
                    }
                  }}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 ${
                    values.isPromo ? 'bg-red-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ${
                      values.isPromo ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {values.isPromo && (
                <div className="pt-3 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="product-promo-price"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Promotional Price (DH) <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="product-promo-price"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      required={values.isPromo}
                      value={values.promoPrice}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, promoPrice: e.target.value }));
                        if (errors.promoPrice) {
                          setErrors((prev) => ({ ...prev, promoPrice: undefined }));
                        }
                      }}
                      placeholder="Ex : 199"
                      aria-invalid={Boolean(errors.promoPrice)}
                      aria-describedby={errors.promoPrice ? 'product-promo-price-error' : undefined}
                      className="w-full h-12 sm:h-11 px-3.5 rounded-xl sm:rounded-lg bg-white border border-slate-300 text-base sm:text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/15"
                    />
                    {errors.promoPrice && (
                      <p
                        id="product-promo-price-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-red-600"
                      >
                        {errors.promoPrice}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="product-promo-end-date"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Promo End Date &amp; Time
                      </label>
                      <span className="text-xs text-slate-400">Optionnel</span>
                    </div>
                    <div className="relative flex items-center">
                      <input
                        id="product-promo-end-date"
                        type="datetime-local"
                        value={values.promoEndDate}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, promoEndDate: e.target.value }))
                        }
                        className={`w-full h-12 sm:h-11 px-3.5 rounded-xl sm:rounded-lg bg-white border border-slate-300 text-base sm:text-sm text-slate-900 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/15 ${
                          values.promoEndDate ? 'pr-10' : ''
                        }`}
                      />
                      {values.promoEndDate && (
                        <button
                          type="button"
                          onClick={() => setValues((prev) => ({ ...prev, promoEndDate: '' }))}
                          aria-label="Effacer la date de fin de promotion"
                          className="absolute right-1.5 w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 inline-flex items-center justify-center"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Images du produit
                </h3>
                <p className="text-xs text-slate-500">
                  Ajoutez autant d’images que souhaité (redimensionnées automatiquement à 1000px max).
                </p>
              </div>
              <span className="text-xs font-mono font-medium text-slate-600 tabular-nums shrink-0 whitespace-nowrap">
                {totalImagesCount} {totalImagesCount > 1 ? 'images' : 'image'}
              </span>
            </div>

            {existingImages.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate-600 mb-2">Images actuelles</p>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {existingImages.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative aspect-square rounded-lg border border-slate-200 bg-slate-100 overflow-hidden group"
                    >
                      <img
                        src={url}
                        alt={`Image existante ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveExistingImage(idx)}
                        disabled={busy}
                        aria-label={`Supprimer l'image existante ${idx + 1}`}
                        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-md bg-slate-900/80 hover:bg-red-600 text-white inline-flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {newImages.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate-600 mb-2">Nouvelles images à ajouter</p>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {newImages.map((img, idx) => (
                    <div
                      key={`${img.name}-${idx}`}
                      className="relative aspect-square rounded-lg border border-slate-200 bg-slate-100 overflow-hidden group"
                    >
                      <img
                        src={img.previewUrl || `data:${img.mimeType};base64,${img.base64}`}
                        alt={`Nouvelle image ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveNewImage(idx)}
                        disabled={busy}
                        aria-label={`Supprimer la nouvelle image ${idx + 1}`}
                        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-md bg-slate-900/80 hover:bg-red-600 text-white inline-flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <input
                ref={fileInputRef}
                id="product-images-input"
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                disabled={busy}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={busy}
                className="w-full min-h-[52px] sm:min-h-[48px] px-4 py-3 rounded-xl sm:rounded-lg border-2 border-dashed border-slate-300 bg-slate-50/70 hover:bg-slate-100 hover:border-slate-400 active:scale-[0.99] sm:active:scale-100 text-sm font-medium text-slate-700 inline-flex items-center justify-center gap-2 disabled:opacity-50 transition-[colors,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                {isCompressing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-slate-600" aria-hidden="true" />
                    <span>Compression des images...</span>
                  </>
                ) : (
                  <>
                    <ImagePlus className="w-4 h-4 text-slate-600" aria-hidden="true" />
                    <span>
                      {totalImagesCount > 0 ? 'Ajouter d’autres images' : 'Sélectionner des images'}
                    </span>
                  </>
                )}
              </button>
            </div>

              </div>
            </div>

            <div className="px-5 sm:px-7 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-5 border-t border-slate-200 bg-slate-50/70 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                className="h-12 sm:h-11 px-5 rounded-xl sm:rounded-lg border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.98] sm:active:scale-100 text-base sm:text-sm font-medium text-slate-700 disabled:opacity-50 transition-[colors,transform] duration-150"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={busy}
                className="h-12 sm:h-11 px-6 rounded-xl sm:rounded-lg bg-slate-900 hover:bg-slate-800 active:scale-[0.98] sm:active:scale-100 text-base sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2 disabled:opacity-60 transition-[colors,transform] duration-150 whitespace-nowrap"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>
                  {isSubmitting
                    ? 'Enregistrement en cours...'
                    : isEditing
                      ? 'Enregistrer les modifications'
                      : 'Ajouter le produit'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
