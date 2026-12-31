import React, { useEffect } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import {
  ARENA_CATEGORIES,
  ArenaCategoryId,
  CASHBACK_HEADLINE,
  EARNARENA_CONFIG,
  resolveArenaRegistration,
} from '../data/earnArenaData';
import { EarnArenaIconBadge } from './BrandLogo';

interface ArenaModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategories: ArenaCategoryId[];
  onToggleCategory: (category: ArenaCategoryId) => void;
}

export function ArenaModal({
  isOpen,
  onClose,
  selectedCategories,
  onToggleCategory,
}: ArenaModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const {
    normalizedCategories,
    combinationLabel,
    totalFee,
    cashbackAmount,
    effectiveCost,
    formUrl,
  } = resolveArenaRegistration(selectedCategories);
  const count = normalizedCategories.length;
  const isReady = count > 0 && formUrl.startsWith('https://');

  return (
    <div
      className="fixed inset-0 z-50 bg-deep-black/85 flex items-center justify-center p-3 sm:p-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="arena-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface-container-lowest border border-outline rounded-xl max-w-2xl w-full max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden shadow-2xl">
        {/* Sticky Modal Header keeps Close (×) visible while scrolling */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 px-4 sm:px-8 pt-4 sm:pt-6 pb-3.5 bg-surface-container-lowest border-b border-outline-variant shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <EarnArenaIconBadge className="w-10 h-10 sm:w-11 sm:h-11 mt-0.5" decorative />
            <div className="min-w-0">
              <h2
                id="arena-modal-title"
                className="font-headline text-headline-md sm:text-headline-lg text-on-surface uppercase leading-tight"
              >
                REGISTER NOW
              </h2>
              <p className="font-body text-body-sm sm:text-body-md text-on-surface-variant mt-1">
                Select one or multiple categories. ₹{EARNARENA_CONFIG.feePerCategory} per category • {CASHBACK_HEADLINE}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            data-testid="arena-modal-close-btn"
            className="w-11 h-11 rounded-lg bg-deep-black border border-outline-variant text-on-surface flex items-center justify-center cursor-pointer hover:border-electric-pink hover:text-electric-pink transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="overflow-y-auto overscroll-contain px-4 sm:px-8 py-4 sm:py-6 space-y-5 flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
            {ARENA_CATEGORIES.map((category) => {
              const isSelected = normalizedCategories.includes(category.id);
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onToggleCategory(category.id)}
                  aria-pressed={isSelected}
                  data-category-card={category.id}
                  className={`text-left p-4 rounded-xl border-2 flex flex-col justify-between gap-3 cursor-pointer transition-colors duration-150 min-h-[112px] ${
                    isSelected
                      ? `${category.borderClass} bg-surface-container`
                      : 'border-outline-variant bg-deep-black hover:border-outline'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-headline text-title-lg text-on-surface">
                      {category.id}
                    </span>
                    <span
                      className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? `${category.accentBgClass} ${category.borderClass} ${category.accentTextClass}`
                          : 'border-outline-variant text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {category.shortDesc}
                    </p>
                    <span className="font-label text-label-md text-on-surface tabular-nums shrink-0">
                      ₹{EARNARENA_CONFIG.feePerCategory}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-4 rounded-lg bg-deep-black border border-outline-variant space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface-variant">
                Selected:{' '}
                <strong className="text-on-surface">
                  {count > 0 ? combinationLabel : 'None'}
                </strong>
              </span>
              <span className="font-headline text-title-md text-electric-pink tabular-nums">
                Total Fee: ₹{totalFee}
              </span>
            </div>
            {count > 0 && (
              <p className="font-body text-body-sm text-electric-lime tabular-nums" data-testid="arena-cashback-summary">
                ₹{totalFee} upfront • ₹{cashbackAmount} cashback (₹{EARNARENA_CONFIG.cashbackPerCategory} per category) • ₹{effectiveCost} effective cost
              </p>
            )}
          </div>

          <p className="font-body text-body-sm text-on-surface-variant">
            Official QR payment (₹{totalFee}) is completed inside the Google Form. Confirmation depends on form submission and payment verification. Cashback is not an upfront discount, not automatic, and not triggered by completing a first project — it applies only after organizer verification of your first genuine paying client through CyphrWeb.
          </p>

          <div className="flex items-center justify-end pt-1">
            {isReady ? (
              <a
                href={formUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="proceed-registration-btn"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-lg bg-electric-pink text-[#09090F] font-label text-label-lg font-bold uppercase shadow-[0_0_24px_rgba(255,33,140,0.4)] hover:bg-[#FF42A1] hover:no-underline transition-colors text-center sm:whitespace-nowrap tabular-nums"
              >
                <span>Proceed to Registration — ₹{totalFee}</span>
                <ArrowUpRight className="w-5 h-5 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                disabled
                data-testid="proceed-registration-btn"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-lg bg-electric-pink text-[#09090F] font-label text-label-lg font-bold uppercase opacity-50 cursor-not-allowed text-center sm:whitespace-nowrap tabular-nums"
              >
                <span>Proceed to Registration — ₹0</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
