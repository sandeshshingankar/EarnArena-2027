import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, X } from 'lucide-react';
import {
  ARENA_CATEGORIES,
  ArenaCategoryId,
  EARNARENA_CONFIG,
} from '../data/earnArenaData';
import { WhatsAppIcon } from './SocialIcons';

export interface SavedRegistration {
  passId: string;
  fullName: string;
  email: string;
  phone: string;
  college: string;
  categories: ArenaCategoryId[];
  subcategories: string[];
  referralNote: string;
  totalFee: number;
  registeredAt: string;
}

interface ArenaModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategories: ArenaCategoryId[];
  onToggleCategory: (category: ArenaCategoryId) => void;
  savedRegistration: SavedRegistration | null;
  onSaveRegistration: (registration: SavedRegistration) => void;
  onClearRegistration: () => void;
  onOpenRules: () => void;
}

type ModalStep = 'select' | 'details' | 'confirmed';

export function ArenaModal({
  isOpen,
  onClose,
  selectedCategories,
  onToggleCategory,
  savedRegistration,
  onSaveRegistration,
  onClearRegistration,
  onOpenRules,
}: ArenaModalProps) {
  const [step, setStep] = useState<ModalStep>(savedRegistration ? 'confirmed' : 'select');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
  const [referralNote, setReferralNote] = useState('');
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (savedRegistration) {
      setStep('confirmed');
    } else {
      setStep('select');
    }
    setFormError(null);
  }, [isOpen, savedRegistration]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const count = selectedCategories.length;
  const totalFee = count * EARNARENA_CONFIG.feePerCategory;

  const routeLabel =
    count === 1
      ? 'One-Category Registration'
      : count === 2
        ? 'Two-Category Registration'
        : count === 3
          ? 'Three-Category Registration'
          : 'Select at least 1 category';

  const getConfiguredFormUrl = () => {
    if (count === 1) return EARNARENA_CONFIG.FORM_ONE_CATEGORY_URL.trim();
    if (count === 2) return EARNARENA_CONFIG.FORM_TWO_CATEGORIES_URL.trim();
    if (count === 3) return EARNARENA_CONFIG.FORM_THREE_CATEGORIES_URL.trim();
    return '';
  };

  const handleContinueFromSelect = () => {
    if (count === 0) return;
    const externalUrl = getConfiguredFormUrl();
    if (externalUrl.startsWith('https://')) {
      let finalUrl = externalUrl;
      if (EARNARENA_CONFIG.prefillFieldId) {
        const sep = externalUrl.includes('?') ? '&' : '?';
        finalUrl +=
          sep +
          encodeURIComponent(EARNARENA_CONFIG.prefillFieldId) +
          '=' +
          encodeURIComponent(selectedCategories.join(', '));
      }
      window.open(finalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    setFormError(null);
    setStep('details');
  };

  const toggleSubcategory = (sub: string) => {
    setSelectedSubcategories((prev) =>
      prev.includes(sub) ? prev.filter((item) => item !== sub) : [...prev, sub],
    );
  };

  const handleSubmitRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedCollege = college.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (trimmedPhone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit WhatsApp or phone number.');
      return;
    }
    if (trimmedCollege.length < 2) {
      setFormError('Please enter your college or institution name.');
      return;
    }
    if (!acceptedRules) {
      setFormError('Please confirm that you accept the official EarnArena 2027 eligibility and competition rules.');
      return;
    }

    const validSubs = selectedSubcategories.filter((sub) =>
      ARENA_CATEGORIES.some(
        (cat) => selectedCategories.includes(cat.id) && cat.subcategories.includes(sub),
      ),
    );

    const passId = `EA27-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    onSaveRegistration({
      passId,
      fullName: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      college: trimmedCollege,
      categories: [...selectedCategories],
      subcategories: validSubs,
      referralNote: referralNote.trim(),
      totalFee,
      registeredAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    });
    setFormError(null);
    setStep('confirmed');
  };

  const activeCategoryObjects = ARENA_CATEGORIES.filter((cat) =>
    selectedCategories.includes(cat.id),
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-deep-black/85 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="arena-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface-container-lowest border border-outline rounded-xl max-w-2xl w-full p-6 sm:p-8 space-y-6 my-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="arena-modal-title" className="font-headline text-headline-lg text-on-surface uppercase">
              {step === 'select' && 'CHOOSE YOUR ARENA.'}
              {step === 'details' && 'COMPLETE REGISTRATION.'}
              {step === 'confirmed' && 'ARENA PASS CONFIRMED.'}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              {step === 'select' && 'One skill or multiple talents? Your choice.'}
              {step === 'details' && 'No separate account needed — enter your participant details below.'}
              {step === 'confirmed' && 'Your EarnArena 2027 entry pass is saved on this device.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 rounded-lg bg-deep-black border border-outline-variant text-on-surface flex items-center justify-center cursor-pointer hover:border-electric-pink transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {step === 'select' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {ARENA_CATEGORIES.map((category) => {
                const isSelected = selectedCategories.includes(category.id);
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => onToggleCategory(category.id)}
                    aria-pressed={isSelected}
                    className={`text-left p-4 rounded-xl border flex flex-col justify-between gap-3 cursor-pointer transition-colors duration-150 ${
                      isSelected
                        ? 'border-electric-pink bg-surface-container'
                        : 'border-outline-variant bg-deep-black hover:border-outline'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-headline text-title-lg text-on-surface">
                        {category.id}
                      </span>
                      <span
                        className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-electric-pink border-electric-pink text-on-electric-pink'
                            : 'border-outline-variant text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={3} aria-hidden="true" />
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {category.shortDesc}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="p-4 rounded-lg bg-deep-black border border-outline-variant flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface-variant">
                Selected Categories:{' '}
                <strong className="text-on-surface">
                  {count > 0 ? selectedCategories.join(' + ') : 'None'}
                </strong>
              </span>
              <span className="font-label text-label-md text-on-surface tabular-nums">
                {routeLabel}
                {count > 0 ? ` • ₹${totalFee}` : ''}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-surface-container border border-outline-variant font-body text-body-sm text-on-surface-variant">
              Registration starts at ₹{EARNARENA_CONFIG.feePerCategory} per main category. Subcategories within your chosen categories are included at no extra fee.
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={count === 0}
                onClick={handleContinueFromSelect}
                className="px-6 py-3.5 rounded-lg bg-electric-pink text-on-electric-pink font-label text-label-lg uppercase disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer hover:opacity-95 whitespace-nowrap"
              >
                CONTINUE TO REGISTRATION →
              </button>
            </div>
          </>
        )}

        {step === 'details' && (
          <form onSubmit={handleSubmitRegistration} className="space-y-4">
            <div className="p-3.5 rounded-lg bg-deep-black border border-outline-variant flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">
                {selectedCategories.join(' + ')}
              </span>
              <span className="font-label text-label-md text-electric-pink tabular-nums">
                Total Fee: ₹{totalFee} ({count} × ₹{EARNARENA_CONFIG.feePerCategory})
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ea-name" className="block font-label text-label-sm text-on-surface-variant uppercase mb-1.5">
                  Full Name *
                </label>
                <input
                  id="ea-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-deep-black border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-electric-pink"
                  required
                />
              </div>
              <div>
                <label htmlFor="ea-email" className="block font-label text-label-sm text-on-surface-variant uppercase mb-1.5">
                  Email Address *
                </label>
                <input
                  id="ea-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aarav@college.edu"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-deep-black border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-electric-pink"
                  required
                />
              </div>
              <div>
                <label htmlFor="ea-phone" className="block font-label text-label-sm text-on-surface-variant uppercase mb-1.5">
                  WhatsApp Number *
                </label>
                <input
                  id="ea-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-deep-black border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-electric-pink"
                  required
                />
              </div>
              <div>
                <label htmlFor="ea-college" className="block font-label text-label-sm text-on-surface-variant uppercase mb-1.5">
                  College / Institution *
                </label>
                <input
                  id="ea-college"
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="MIT / COEP / Symbiosis"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-deep-black border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-electric-pink"
                  required
                />
              </div>
            </div>

            <div>
              <span className="block font-label text-label-sm text-on-surface-variant uppercase mb-2">
                Select Subcategories (Optional • Included at ₹0 extra)
              </span>
              <div className="flex flex-wrap gap-2">
                {activeCategoryObjects.flatMap((cat) =>
                  cat.subcategories.map((sub) => {
                    const checked = selectedSubcategories.includes(sub);
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleSubcategory(sub)}
                        aria-pressed={checked}
                        className={`px-3 py-1.5 rounded-lg border font-label text-label-sm cursor-pointer transition-colors ${
                          checked
                            ? 'bg-electric-purple border-electric-purple text-on-electric-purple'
                            : 'bg-deep-black border-outline-variant text-on-surface-variant hover:border-outline'
                        }`}
                      >
                        {sub}
                      </button>
                    );
                  }),
                )}
              </div>
            </div>

            <div>
              <label htmlFor="ea-referral" className="block font-label text-label-sm text-on-surface-variant uppercase mb-1.5">
                CyphrWeb Client Referral Note (Optional, for ₹50 cashback eligibility)
              </label>
              <input
                id="ea-referral"
                type="text"
                value={referralNote}
                onChange={(e) => setReferralNote(e.target.value)}
                placeholder="Client business or contact name if referring"
                className="w-full px-3.5 py-2.5 rounded-lg bg-deep-black border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-electric-pink"
              />
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedRules}
                onChange={(e) => setAcceptedRules(e.target.checked)}
                className="mt-1 rounded border-outline-variant bg-deep-black text-electric-pink focus:ring-electric-pink"
              />
              <span className="font-body text-body-sm text-on-surface-variant">
                I accept the{' '}
                <button
                  type="button"
                  onClick={onOpenRules}
                  className="text-electric-pink underline hover:opacity-90 cursor-pointer"
                >
                  official EarnArena 2027 rules &amp; eligibility terms
                </button>{' '}
                and understand that rewards and Top 50 interviews are performance-based.
              </span>
            </label>

            {formError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-error/15 border border-error text-on-surface font-body text-body-sm"
              >
                {formError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep('select')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-deep-black border border-outline-variant text-on-surface font-label text-label-md uppercase cursor-pointer hover:border-outline"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back</span>
              </button>
              <button
                type="submit"
                className="px-6 py-3.5 rounded-lg bg-electric-pink text-on-electric-pink font-label text-label-lg uppercase cursor-pointer hover:opacity-95 whitespace-nowrap"
              >
                CONFIRM ARENA ENTRY →
              </button>
            </div>
          </form>
        )}

        {step === 'confirmed' && savedRegistration && (
          <div className="space-y-5">
            <div className="p-5 rounded-xl bg-deep-black border-2 border-electric-lime space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-label text-label-md text-electric-lime uppercase">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  <span>Registered Participant</span>
                </span>
                <span className="font-label text-label-md text-on-surface tabular-nums">
                  PASS ID: {savedRegistration.passId}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
                <div>
                  <span className="block font-label text-label-sm text-on-surface-variant uppercase">
                    Participant
                  </span>
                  <span className="font-headline text-title-md text-on-surface">
                    {savedRegistration.fullName}
                  </span>
                </div>
                <div>
                  <span className="block font-label text-label-sm text-on-surface-variant uppercase">
                    Institution
                  </span>
                  <span className="font-body text-body-md text-on-surface">
                    {savedRegistration.college}
                  </span>
                </div>
                <div>
                  <span className="block font-label text-label-sm text-on-surface-variant uppercase">
                    Selected Categories
                  </span>
                  <span className="font-label text-label-md text-electric-pink">
                    {savedRegistration.categories.join(' + ')}
                  </span>
                </div>
                <div>
                  <span className="block font-label text-label-sm text-on-surface-variant uppercase">
                    Fee Summary
                  </span>
                  <span className="font-headline text-title-md text-on-surface tabular-nums">
                    ₹{savedRegistration.totalFee}
                  </span>
                </div>
              </div>

              {savedRegistration.subcategories.length > 0 && (
                <div>
                  <span className="block font-label text-label-sm text-on-surface-variant uppercase mb-1">
                    Subcategories
                  </span>
                  <p className="font-body text-body-sm text-on-surface">
                    {savedRegistration.subcategories.join(' • ')}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  onClearRegistration();
                  setStep('select');
                }}
                className="px-4 py-3 rounded-lg bg-deep-black border border-outline-variant text-on-surface-variant font-label text-label-md uppercase cursor-pointer hover:text-on-surface"
              >
                Edit / New Registration
              </button>
              <a
                href={EARNARENA_CONFIG.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-whatsapp-green text-on-whatsapp-green font-label text-label-lg uppercase hover:opacity-95 whitespace-nowrap"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>JOIN WHATSAPP UPDATES</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
