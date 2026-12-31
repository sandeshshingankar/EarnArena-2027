import React, { useState } from 'react';
import { Phone, Sparkles } from 'lucide-react';
import { ArenaCategoryId, EARNARENA_CONFIG, NAV_LINKS } from '../data/earnArenaData';
import { InstagramIcon, WhatsAppIcon } from './SocialIcons';
import { EarnArenaFullLogo } from './BrandLogo';

interface FooterProps {
  onOpenRules: () => void;
  onOpenArena: (preset?: ArenaCategoryId) => void;
  onOpenPrivacy: () => void;
  onOpenAdmin: () => void;
  onOpenChat: () => void;
  chatOpen: boolean;
}

export function Footer({
  onOpenRules,
  onOpenArena,
  onOpenPrivacy,
  onOpenAdmin,
  onOpenChat,
  chatOpen,
}: FooterProps) {
  const [sparkTaps, setSparkTaps] = useState(0);
  const [secretMessage, setSecretMessage] = useState<string | null>(null);
  const { leadOrganiser } = EARNARENA_CONFIG;

  const handleSecretTap = () => {
    const next = sparkTaps + 1;
    setSparkTaps(next);
    if (next >= 3) {
      setSparkTaps(0);
      setSecretMessage('You found the Arena secret! Scroll up & tap the golden star 5×.');
      window.setTimeout(() => setSecretMessage(null), 3200);
    }
  };

  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-card-heading"
        className="bg-deep-black border-b border-outline-variant py-12 lg:py-16"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="relative rounded-2xl border-2 border-electric-cyan/60 bg-surface-container-lowest p-6 sm:p-8 shadow-[0_0_40px_rgba(0,229,255,0.14)] overflow-hidden">
            <div
              className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-electric-pink/15 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-start gap-4 min-w-0">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-electric-cyan/15 border border-electric-cyan/50 text-electric-cyan shrink-0">
                  <Phone className="w-6 h-6" aria-hidden="true" />
                </span>
                <div className="min-w-0 space-y-1">
                  <span className="inline-block font-label text-label-sm uppercase tracking-wider text-electric-cyan">
                    Direct Contact
                  </span>
                  <h2
                    id="contact-card-heading"
                    className="font-headline text-headline-sm sm:text-headline-md text-on-surface leading-tight"
                  >
                    {leadOrganiser.name}
                  </h2>
                  <p className="font-label text-label-md uppercase text-electric-pink">
                    {leadOrganiser.role}
                  </p>
                  <a
                    href={leadOrganiser.telHref}
                    className="inline-flex flex-wrap items-center gap-2 pt-1 font-display text-lg sm:text-xl font-bold text-on-surface hover:text-electric-cyan transition-colors tabular-nums break-words"
                  >
                    <span>{leadOrganiser.phone}</span>
                  </a>
                </div>
              </div>

              <a
                href={leadOrganiser.telHref}
                data-testid="call-tejas-btn"
                className="magnetic-btn inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-electric-pink text-on-electric-pink font-label text-label-lg uppercase shadow-[0_0_24px_rgba(255,33,140,0.35)] hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>Call Now</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-surface-container-lowest text-on-surface py-10 pb-28 lg:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <EarnArenaFullLogo imgClassName="h-9 sm:h-10" loading="lazy" />
            <div className="flex items-center gap-2">
              <p className="font-body text-body-sm text-on-surface-variant">
                EARNARENA 2027 • Presented by CYPHRWEB × OUTS11
              </p>
              <button
                type="button"
                onClick={handleSecretTap}
                aria-label="Sparkle Easter egg"
                title="Psst..."
                className="inline-flex items-center justify-center w-5 h-5 rounded-full text-bright-yellow/60 hover:text-bright-yellow hover:scale-125 transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            {secretMessage && (
              <p role="status" className="text-xs font-label text-bright-yellow">
                {secretMessage}
              </p>
            )}
          </div>

          <nav
            className="flex flex-wrap items-center gap-5 font-label text-label-md text-on-surface-variant uppercase"
            aria-label="Footer Navigation"
          >
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-on-surface whitespace-nowrap">
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenRules}
              className="hover:text-on-surface uppercase cursor-pointer whitespace-nowrap"
            >
              Rules &amp; Legal
            </button>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="hover:text-on-surface uppercase cursor-pointer whitespace-nowrap"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hover:text-electric-cyan uppercase cursor-pointer whitespace-nowrap"
            >
              Admin
            </button>
            <a
              href={EARNARENA_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="text-on-surface hover:text-electric-pink"
            >
              <InstagramIcon className="w-5 h-5" />
            </a>
            <a
              href={EARNARENA_CONFIG.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="text-on-surface hover:text-whatsapp-green"
            >
              <WhatsAppIcon className="w-5 h-5" />
            </a>
          </nav>
        </div>
      </footer>

      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-container-lowest/98 border-t border-outline-variant px-3 sm:px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] flex items-center justify-between gap-2 sm:gap-3 backdrop-blur-sm">
        <div className="min-w-0 flex-1">
          <span className="block font-label text-[10px] sm:text-label-sm text-on-surface-variant uppercase tracking-wide truncate">
            EARNARENA 2027
          </span>
          <span className="font-headline text-sm sm:text-title-md text-on-surface truncate block tabular-nums">
            <span className="sm:hidden">From ₹{EARNARENA_CONFIG.feePerCategory}</span>
            <span className="hidden sm:inline">Starts at ₹{EARNARENA_CONFIG.feePerCategory} / Category</span>
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenChat}
          aria-label="Ask Arena Event Chatbot"
          aria-expanded={chatOpen}
          data-testid="mobile-ask-arena-trigger"
          title="Need help? Ask Arena"
          className="relative inline-flex items-center justify-center w-11 h-11 rounded-full border border-electric-cyan/70 bg-deep-black text-on-surface shadow-[0_0_16px_rgba(0,229,255,0.28)] hover:border-electric-pink transition-colors cursor-pointer shrink-0"
        >
          <img
            src="/assets/aistudio/EarnArena_Transparent_Icon_02633b56.png"
            alt=""
            aria-hidden="true"
            width={28}
            height={28}
            className="w-7 h-7 object-contain rounded-full bg-white p-0.5"
          />
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-electric-cyan border-2 border-surface-container-lowest ea-live-dot"
          />
        </button>
        <button
          type="button"
          onClick={() => onOpenArena()}
          className="ea-register-btn min-h-[44px] px-3.5 sm:px-5 py-2.5 rounded-lg font-label text-[13px] sm:text-label-lg uppercase whitespace-nowrap cursor-pointer shrink-0"
        >
          <span className="relative z-10">Register Now →</span>
        </button>
      </div>
    </>
  );
}

