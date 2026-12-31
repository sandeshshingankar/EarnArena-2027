import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { CASHBACK_RULE_SUMMARY, PRICING_TIERS } from '../data/earnArenaData';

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
        <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-4">
          <div>
            <h2 id="rules-modal-title" className="font-headline text-headline-md text-on-surface uppercase">
              EARNARENA 2027 — OFFICIAL RULES &amp; DISCLOSURES
            </h2>
            <p className="font-body text-xs text-on-surface-variant mt-1">
              Presented by CyphrWeb × OUTS11 • Two Sprints
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rules modal"
            className="w-9 h-9 rounded-lg bg-deep-black border border-outline-variant text-on-surface flex items-center justify-center cursor-pointer hover:border-electric-pink shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 font-body text-body-sm text-on-surface-variant leading-relaxed">
          <section className="space-y-1.5">
            <h3 className="font-headline text-title-sm text-on-surface uppercase">
              1. Registration &amp; Pricing
            </h3>
            <p>
              Use <strong className="text-on-surface">Register Now</strong> to choose your category combination (Coding, Marketing, Sales, or any combination of 2 or all 3).
            </p>
            <p>
              Pricing: 1 category ₹{PRICING_TIERS[1].upfront} upfront (₹{PRICING_TIERS[1].cashback} cashback, ₹{PRICING_TIERS[1].effectiveCost} effective cost) • Any 2 categories ₹{PRICING_TIERS[2].upfront} upfront (₹{PRICING_TIERS[2].cashback} cashback, ₹{PRICING_TIERS[2].effectiveCost} effective cost) • All 3 categories ₹{PRICING_TIERS[3].upfront} upfront (₹{PRICING_TIERS[3].cashback} cashback, ₹{PRICING_TIERS[3].effectiveCost} effective cost). {CASHBACK_RULE_SUMMARY}
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-headline text-title-sm text-on-surface uppercase">
              2. Two Sprints Schedule &amp; Eligibility
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-on-surface">Sprint 01:</strong> Sales &amp; Marketing: 21 Jan – 4 Feb 2027 (Break: 5–6 Feb) • Coding: 31 Jan – 14 Feb 2027 (Break: 15–16 Feb).
              </li>
              <li>
                <strong className="text-on-surface">Sprint 02:</strong> Sales &amp; Marketing: 7–21 Feb 2027 (Break: 22–23 Feb) • Coding: 17 Feb – 3 Mar 2027 (Break: 4–5 Mar).
              </li>
            </ul>
            <p>
              Participants who do not qualify for Sprint 02 will be eliminated according to the approved eligibility rules.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-headline text-title-sm text-on-surface uppercase">
              3. Rewards, Earnings &amp; Interview Opportunities
            </h3>
            <p>
              Reward lineup: <strong className="text-on-surface">Movie Tickets OR DJ Party OR Wet&apos;nJoy Passes OR Goa Trip OR Manali Trip</strong>. Each sprint offers a reward from this lineup, with a total of <strong className="text-on-surface">60 participants</strong> receiving rewards across the two sprints. Additionally, <strong className="text-on-surface">50 eligible performers</strong> will receive interview-call opportunities.
            </p>
            <p>
              <strong className="text-on-surface">Opportunity to earn ₹10,000+</strong> — represents potential participant earnings from paid work, depending on performance and client work (not guaranteed).
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-headline text-title-sm text-on-surface uppercase">
              4. Verification &amp; Support
            </h3>
            <p>
              Registration and official QR payment are completed exclusively inside the official Google Form for your selected category combination. Confirmation depends on valid submission and organizer payment verification.
            </p>
          </section>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-electric-pink text-on-electric-pink font-label text-xs uppercase cursor-pointer hover:opacity-95"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
