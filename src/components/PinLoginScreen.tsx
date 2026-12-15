import { useState, type FormEvent } from 'react';
import { Delete, Eye, EyeOff, Lock, ArrowRight } from 'lucide-react';
import { verifyPin } from '../utils/productUtils';

interface PinLoginScreenProps {
  onSuccess: () => void;
}

const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function PinLoginScreen({ onSuccess }: PinLoginScreenProps) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  const handleDigitPress = (digit: string) => {
    if (pin.length >= 4) return;
    const nextPin = pin + digit;
    setPin(nextPin);
    if (error) setError('');
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    if (error) setError('');
  };

  const handleInputChange = (value: string) => {
    const numericOnly = value.replace(/\D/g, '').slice(0, 4);
    setPin(numericOnly);
    if (error) setError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pin.length < 4) {
      setError('Veuillez saisir les 4 chiffres du code PIN.');
      return;
    }
    if (verifyPin(pin)) {
      onSuccess();
    } else {
      setError('Code PIN incorrect. Veuillez réessayer.');
      setPin('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center mb-5">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Magicoo Store - Admin
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Saisissez votre code PIN à 4 chiffres pour accéder à la gestion du catalogue.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-6" noValidate>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="admin-pin-input"
                className="text-sm font-medium text-slate-700"
              >
                Code PIN à 4 chiffres
              </label>
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 py-1 px-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                aria-label={showPin ? 'Masquer le code PIN' : 'Afficher le code PIN'}
              >
                {showPin ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Masquer</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Afficher</span>
                  </>
                )}
              </button>
            </div>

            <input
              id="admin-pin-input"
              type={showPin ? 'text' : 'password'}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={4}
              value={pin}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="••••"
              autoFocus
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'pin-error-message' : undefined}
              className="w-full h-14 text-center font-mono text-2xl font-semibold tracking-[0.65em] bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-colors"
            />

            {error && (
              <p
                id="pin-error-message"
                role="alert"
                className="mt-2.5 text-sm font-medium text-red-600 text-center"
              >
                {error}
              </p>
            )}
          </div>

          <div
            className="grid grid-cols-3 gap-3 sm:gap-2.5"
            role="group"
            aria-label="Clavier numérique"
          >
            {KEYPAD_DIGITS.map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigitPress(digit)}
                className="h-14 sm:h-12 rounded-xl bg-slate-50 hover:bg-slate-100 active:bg-slate-200 active:scale-[0.96] sm:active:scale-100 border border-slate-200 font-mono text-xl sm:text-lg font-semibold text-slate-900 transition-[colors,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPin('');
                setError('');
              }}
              className="h-14 sm:h-12 rounded-xl bg-slate-50 hover:bg-slate-100 active:bg-slate-200 active:scale-[0.96] sm:active:scale-100 border border-slate-200 text-sm sm:text-xs font-medium text-slate-600 transition-[colors,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Effacer
            </button>
            <button
              type="button"
              onClick={() => handleDigitPress('0')}
              className="h-14 sm:h-12 rounded-xl bg-slate-50 hover:bg-slate-100 active:bg-slate-200 active:scale-[0.96] sm:active:scale-100 border border-slate-200 font-mono text-xl sm:text-lg font-semibold text-slate-900 transition-[colors,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Supprimer le dernier chiffre"
              className="h-14 sm:h-12 rounded-xl bg-slate-50 hover:bg-slate-100 active:bg-slate-200 active:scale-[0.96] sm:active:scale-100 border border-slate-200 flex items-center justify-center text-slate-700 transition-[colors,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              <Delete className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="submit"
            className="w-full h-14 sm:h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 active:scale-[0.98] sm:active:scale-100 text-white text-base sm:text-sm font-semibold transition-[colors,transform] duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <span>Déverrouiller</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
