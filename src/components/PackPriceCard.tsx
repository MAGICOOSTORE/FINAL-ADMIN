import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Package } from 'lucide-react';
import type { PackSettings } from '../types/product';
import { parseOptionalPrice, parsePackQty } from '../utils/productUtils';

interface PackPriceCardProps {
  currentSettings: PackSettings | null;
  isLoading: boolean;
  isSaving: boolean;
  loadError: string | null;
  onSave: (nextSettings: PackSettings) => Promise<boolean>;
}

export function PackPriceCard({
  currentSettings,
  isLoading,
  isSaving,
  loadError,
  onSave,
}: PackPriceCardProps) {
  const [priceInput, setPriceInput] = useState<string>(() =>
    currentSettings ? String(currentSettings.pack_price) : ''
  );
  const [qtyInput, setQtyInput] = useState<string>(() =>
    currentSettings ? String(currentSettings.pack_qty) : ''
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<'qty' | 'price' | null>(null);

  useEffect(() => {
    if (currentSettings) {
      setPriceInput(String(currentSettings.pack_price));
      setQtyInput(String(currentSettings.pack_qty));
      setValidationError(null);
      setInvalidField(null);
    }
  }, [currentSettings]);

  const parsedPrice = parseOptionalPrice(priceInput);
  const parsedQty = parsePackQty(qtyInput);
  const isUnchanged =
    currentSettings !== null &&
    parsedPrice !== null &&
    parsedQty !== null &&
    parsedPrice === currentSettings.pack_price &&
    parsedQty === currentSettings.pack_qty;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoading || isSaving) return;

    if (parsedQty === null) {
      setInvalidField('qty');
      setValidationError('Please enter a whole number of items (minimum 1).');
      return;
    }

    if (parsedPrice === null) {
      setInvalidField('price');
      setValidationError('Please enter a valid price (0 or higher).');
      return;
    }

    setInvalidField(null);
    setValidationError(null);

    const nextSettings: PackSettings = {
      pack_price: Number(parsedPrice),
      pack_qty: Number(parsedQty),
    };
    const saved = await onSave(nextSettings);
    if (saved) {
      setPriceInput(String(nextSettings.pack_price));
      setQtyInput(String(nextSettings.pack_qty));
    }
  };

  return (
    <section
      aria-labelledby="pack-settings-card-title"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3.5 md:gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2
              id="pack-settings-card-title"
              className="text-sm font-semibold text-slate-900 leading-tight"
            >
              Pack Offer Settings
            </h2>
            <p
              className={`text-xs mt-0.5 truncate ${
                !isLoading && loadError ? 'text-red-600' : 'text-slate-500'
              }`}
            >
              {isLoading
                ? 'Loading current pack settings...'
                : loadError
                  ? loadError
                  : currentSettings !== null
                    ? `Current offer: ${currentSettings.pack_qty} ${
                        currentSettings.pack_qty === 1 ? 'item' : 'items'
                      } = ${currentSettings.pack_price} DH`
                    : 'Set the pack size and total price.'}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-2 sm:flex sm:items-end gap-2 sm:gap-2.5 w-full md:w-auto shrink-0"
        >
          <div className="min-w-0 sm:w-32">
            <label
              htmlFor="pack-qty-input"
              className="block text-[11px] font-medium text-slate-500 mb-1"
            >
              Items / pack
            </label>
            <div className="relative">
              <input
                id="pack-qty-input"
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                value={qtyInput}
                disabled={isLoading || isSaving}
                onChange={(e) => {
                  setQtyInput(e.target.value);
                  if (validationError) {
                    setValidationError(null);
                    setInvalidField(null);
                  }
                }}
                placeholder={isLoading ? '...' : '3'}
                aria-invalid={invalidField === 'qty'}
                aria-describedby={validationError ? 'pack-settings-error' : undefined}
                className={`w-full h-11 sm:h-10 pl-3.5 pr-12 rounded-xl sm:rounded-lg bg-slate-50 border text-base sm:text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 disabled:opacity-60 transition-colors ${
                  invalidField === 'qty'
                    ? 'border-red-400 focus:border-red-600 focus:ring-red-600/15'
                    : 'border-slate-200 focus:border-slate-900 focus:ring-slate-900/10'
                }`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400"
              >
                items
              </span>
            </div>
          </div>

          <div className="min-w-0 sm:w-36">
            <label
              htmlFor="pack-price-input"
              className="block text-[11px] font-medium text-slate-500 mb-1"
            >
              Pack price
            </label>
            <div className="relative">
              <input
                id="pack-price-input"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={priceInput}
                disabled={isLoading || isSaving}
                onChange={(e) => {
                  setPriceInput(e.target.value);
                  if (validationError) {
                    setValidationError(null);
                    setInvalidField(null);
                  }
                }}
                placeholder={isLoading ? '...' : '250'}
                aria-invalid={invalidField === 'price'}
                aria-describedby={validationError ? 'pack-settings-error' : undefined}
                className={`w-full h-11 sm:h-10 pl-3.5 pr-11 rounded-xl sm:rounded-lg bg-slate-50 border text-base sm:text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 disabled:opacity-60 transition-colors ${
                  invalidField === 'price'
                    ? 'border-red-400 focus:border-red-600 focus:ring-red-600/15'
                    : 'border-slate-200 focus:border-slate-900 focus:ring-slate-900/10'
                }`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400"
              >
                DH
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || isSaving || isUnchanged}
            className="col-span-2 sm:w-auto h-11 sm:h-10 px-5 rounded-xl sm:rounded-lg bg-slate-900 hover:bg-slate-800 active:scale-[0.98] sm:active:scale-100 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 disabled:opacity-50 transition-[colors,transform] duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : (
              <span>Save</span>
            )}
          </button>
        </form>
      </div>

      {validationError && (
        <p
          id="pack-settings-error"
          role="alert"
          className="mt-2 text-xs font-medium text-red-600 md:text-right"
        >
          {validationError}
        </p>
      )}
    </section>
  );
}
