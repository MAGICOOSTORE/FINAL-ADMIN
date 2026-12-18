import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Package } from 'lucide-react';
import { parseOptionalPrice } from '../utils/productUtils';

interface PackPriceCardProps {
  currentPrice: number | null;
  isLoading: boolean;
  isSaving: boolean;
  loadError: string | null;
  onSave: (nextPrice: number) => Promise<boolean>;
}

export function PackPriceCard({
  currentPrice,
  isLoading,
  isSaving,
  loadError,
  onSave,
}: PackPriceCardProps) {
  const [inputValue, setInputValue] = useState<string>(() =>
    currentPrice !== null ? String(currentPrice) : ''
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (currentPrice !== null) {
      setInputValue(String(currentPrice));
      setValidationError(null);
    }
  }, [currentPrice]);

  const parsedValue = parseOptionalPrice(inputValue);
  const isUnchanged = parsedValue !== null && currentPrice !== null && parsedValue === currentPrice;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoading || isSaving) return;

    if (parsedValue === null) {
      setValidationError('Please enter a valid price (0 or higher).');
      return;
    }

    setValidationError(null);
    const saved = await onSave(Number(parsedValue));
    if (saved) {
      setInputValue(String(Number(parsedValue)));
    }
  };

  return (
    <section
      aria-labelledby="pack-price-card-title"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 sm:gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2
              id="pack-price-card-title"
              className="text-sm font-semibold text-slate-900 leading-tight"
            >
              3-Accessory Pack Price
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {isLoading
                ? 'Loading current pack price...'
                : loadError
                  ? loadError
                  : currentPrice !== null
                    ? `Current offer: 3 accessories = ${currentPrice} DH`
                    : 'Set the price for the 3-accessory pack offer.'}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto shrink-0"
        >
          <div className="relative w-full sm:w-40">
            <label htmlFor="pack-price-input" className="sr-only">
              3-Accessory Pack Price (DH)
            </label>
            <input
              id="pack-price-input"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={inputValue}
              disabled={isLoading || isSaving}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder={isLoading ? '...' : '250'}
              aria-invalid={Boolean(validationError)}
              aria-describedby={validationError ? 'pack-price-input-error' : undefined}
              className="w-full h-11 sm:h-10 pl-3.5 pr-11 rounded-xl sm:rounded-lg bg-slate-50 border border-slate-200 text-base sm:text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 disabled:opacity-60 transition-colors"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400"
            >
              DH
            </span>
          </div>

          <button
            type="submit"
            disabled={isLoading || isSaving || isUnchanged}
            className="w-full sm:w-auto h-11 sm:h-10 px-4 rounded-xl sm:rounded-lg bg-slate-900 hover:bg-slate-800 active:scale-[0.98] sm:active:scale-100 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 disabled:opacity-50 transition-[colors,transform] duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : (
              <span>Save Price</span>
            )}
          </button>
        </form>
      </div>

      {validationError && (
        <p
          id="pack-price-input-error"
          role="alert"
          className="mt-2 text-xs font-medium text-red-600 sm:text-right"
        >
          {validationError}
        </p>
      )}
    </section>
  );
}
