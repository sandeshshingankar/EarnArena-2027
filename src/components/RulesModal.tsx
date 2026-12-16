import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RulesModal({ isOpen, onClose }: RulesModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-deep-black/85 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface-container-lowest border border-outline rounded-xl max-w-2xl w-full p-6 sm:p-8 space-y-5 my-auto max-h-[85vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="font-label text-label-sm text-electric-pink uppercase">
              CYPHRWEB × OUTS11
            </span>
            <h2 id="rules-modal-title" className="font-headline text-headline-lg text-on-surface uppercase mt-1">
              OFFICIAL RULES &amp; LEGAL TERMS
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rules modal"
            className="w-10 h-10 rounded-lg bg-deep-black border border-outline-variant text-on-surface flex items-center justify-center cursor-pointer hover:border-electric-pink transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 font-body text-body-sm text-on-surface-variant">
          <section className="p-4 rounded-lg bg-deep-black border border-outline-variant space-y-1.5">
            <h3 className="font-headline text-title-md text-on-surface uppercase">
              1. Registration &amp; Eligibility
            </h3>
            <p>
              Registration is open from 01 January 2027 to 01 February 2027. Students meeting official competition eligibility rules may register across one, two, or all three main categories (Coding, Marketing, Sales) at ₹99 per main category.
            </p>
          </section>

          <section className="p-4 rounded-lg bg-deep-black border border-outline-variant space-y-1.5">
            <h3 className="font-headline text-title-md text-on-surface uppercase">
              2. Sprint Format &amp; Schedule
            </h3>
            <p>
              The competition runs from 02 February to 18 April 2027 across 4 Sprints of 15 active days each. Marketing &amp; Sales begin first in every Sprint; Coding starts 10 days later, with 2 break days between consecutive Sprints within each category.
            </p>
          </section>

          <section className="p-4 rounded-lg bg-deep-black border border-outline-variant space-y-1.5">
            <h3 className="font-headline text-title-md text-on-surface uppercase">
              3. Rewards &amp; Top 50 Opportunities
            </h3>
            <p>
              120 total reward opportunities (30 per Sprint: 10 Coding, 10 Marketing, 10 Sales) are strictly performance-based. Registration does not guarantee a reward. Top 50 performers across categories may be shortlisted for relevant interview opportunities subject to confirmed openings and selection criteria; participation does not guarantee jobs, internships, or placements.
            </p>
          </section>

          <section className="p-4 rounded-lg bg-deep-black border border-outline-variant space-y-1.5">
            <h3 className="font-headline text-title-md text-on-surface uppercase">
              4. Conditional ₹50 Referral Cashback
            </h3>
            <p>
              Participants who refer one genuine paying client through CyphrWeb become eligible for ₹50 cashback after client onboarding and payment verification. Cashback is never deducted from initial registration fees and requires verified proof.
            </p>
          </section>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 rounded-lg bg-electric-pink text-on-electric-pink font-label text-label-lg uppercase cursor-pointer hover:opacity-95"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}
