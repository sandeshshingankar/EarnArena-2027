import React, { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { ArenaCategoryId, EARNARENA_CONFIG, FAQ_ITEMS } from '../data/earnArenaData';

interface FaqAndFinalCtaProps {
  onOpenArena: (preset?: ArenaCategoryId) => void;
}

export function FaqAndFinalCta({ onOpenArena }: FaqAndFinalCtaProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleIndex = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <>
      <section id="faq" className="bg-deep-black py-16 lg:py-20 border-b border-outline-variant">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <span className="inline-block px-3 py-1 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-md uppercase mb-3">
              GOT QUESTIONS?
            </span>
            <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface">
              FREQUENTLY ASKED.
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              const triggerId = `faq-trigger-${idx}`;
              const panelId = `faq-panel-${idx}`;
              return (
                <div
                  key={item.question}
                  className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden"
                >
                  <button
                    id={triggerId}
                    type="button"
                    onClick={() => toggleIndex(idx)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full min-h-[44px] p-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-surface-container-low transition-colors duration-150"
                  >
                    <span className="font-headline text-title-md text-on-surface">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-on-surface-variant shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-electric-pink' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className="px-5 pb-5 pt-0"
                    >
                      <p className="font-body text-body-md text-on-surface-variant">
                        {item.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="hero-surface py-16 lg:py-20 border-b border-outline-variant">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="font-display text-display-lg-mobile lg:text-display-xl text-on-surface uppercase mb-4 text-balance">
            A FEW MONTHS FROM NOW, YOU&apos;LL BE GLAD YOU STARTED.
          </h2>
          <p className="font-headline text-headline-md text-on-surface-variant uppercase max-w-2xl mx-auto mb-6">
            YOUR NEXT BIG WIN STARTS HERE.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            <span className="px-3 py-1 rounded-full bg-surface-container-lowest border border-electric-cyan font-label text-label-sm text-on-surface uppercase">
              Coding
            </span>
            <span className="px-3 py-1 rounded-full bg-surface-container-lowest border border-electric-pink font-label text-label-sm text-on-surface uppercase">
              Marketing
            </span>
            <span className="px-3 py-1 rounded-full bg-surface-container-lowest border border-electric-lime font-label text-label-sm text-on-surface uppercase">
              Sales
            </span>
            <span className="px-3 py-1 rounded-full bg-surface-container-lowest border border-outline-variant font-label text-label-sm text-on-surface uppercase">
              Real-world challenges
            </span>
            <span className="px-3 py-1 rounded-full bg-surface-container-lowest border border-vibrant-orange font-label text-label-sm text-on-surface uppercase">
              Exciting rewards
            </span>
            <span className="px-3 py-1 rounded-full bg-surface-container-lowest border border-electric-purple font-label text-label-sm text-on-surface uppercase">
              Career opportunities
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-10">
            <button
              type="button"
              onClick={() => onOpenArena()}
              className="magnetic-btn ea-register-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-4 rounded-xl font-label text-title-md uppercase cursor-pointer sm:whitespace-nowrap"
            >
              <span className="relative z-10">Register Now</span>
              <ArrowRight className="w-5 h-5 relative z-10 shrink-0" aria-hidden="true" />
            </button>
            <a
              href={EARNARENA_CONFIG.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-4 rounded-lg bg-surface-container-lowest border border-whatsapp-green text-on-surface font-label text-title-md uppercase hover:bg-whatsapp-green hover:text-on-whatsapp-green transition-colors duration-150 sm:whitespace-nowrap"
            >
              <span>JOIN THE COMMUNITY</span>
            </a>
          </div>

          <p className="font-headline text-title-lg text-electric-lime uppercase tracking-wider">
            A SIDE INCOME MARATHON
          </p>
          <p className="font-label text-label-md text-on-surface-variant uppercase mt-1">
            EARNARENA 2027
          </p>
        </div>
      </section>
    </>
  );
}
