import { useEffect, useState } from 'react';

interface WelcomeSplashProps {
  isVisible: boolean;
  onComplete: () => void;
}

const HOLD_DURATION_MS = 1800;
const EXIT_DURATION_MS = 450;

export function WelcomeSplash({ isVisible, onComplete }: WelcomeSplashProps) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (!isVisible) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      const quickTimer = window.setTimeout(onComplete, 500);
      return () => window.clearTimeout(quickTimer);
    }

    const exitTimer = window.setTimeout(() => {
      setIsExiting(true);
    }, HOLD_DURATION_MS);

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, HOLD_DURATION_MS + EXIT_DURATION_MS);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [isVisible, onComplete]);

  if (!isVisible) return null;

  const handleSkip = () => {
    if (isExiting) return;
    setIsExiting(true);
    window.setTimeout(onComplete, 280);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Welcome Boss - Magicoo Store Admin"
      data-testid="welcome-splash"
      onClick={handleSkip}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 bg-white text-slate-900 border-b border-slate-200 select-none cursor-pointer transition-transform duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
        isExiting ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div
        className={`flex flex-col items-center text-center max-w-lg transition-opacity duration-200 ${
          isExiting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="animate-welcome-pop w-14 h-14 rounded-xl bg-red-600 text-white flex items-center justify-center mb-6 shadow-sm font-display text-2xl font-bold tracking-tight">
          M
        </div>

        <h2 className="animate-welcome-rise text-4xl sm:text-5xl font-bold tracking-tight text-slate-900">
          Welcome Boss
        </h2>

        <div className="animate-welcome-line mt-4 h-0.5 w-24 bg-red-600 origin-center rounded-full" />

        <p className="animate-welcome-sub mt-4 text-sm sm:text-base font-medium text-slate-600 tracking-wide">
          Magicoo Store · Espace Administration
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="animate-welcome-sub mt-8 px-4 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-xs font-medium text-slate-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
        >
          Continuer
        </button>
      </div>
    </div>
  );
}
