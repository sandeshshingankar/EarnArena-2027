import React from 'react';
import { ArenaCategoryId, EARNARENA_CONFIG, NAV_LINKS } from '../data/earnArenaData';
import { InstagramIcon, WhatsAppIcon } from './SocialIcons';

interface FooterProps {
  onOpenRules: () => void;
  onOpenArena: (preset?: ArenaCategoryId) => void;
}

export function Footer({ onOpenRules, onOpenArena }: FooterProps) {
  return (
    <>
      <footer className="bg-surface-container-lowest text-on-surface py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-headline text-title-lg text-on-surface uppercase">EARNARENA 2027</p>
            <p className="font-body text-body-sm text-on-surface-variant">
              ENTER. COMPETE. EARN. • Presented by CYPHRWEB × OUTS11
            </p>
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

      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-container-lowest border-t border-outline-variant px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="block font-label text-label-sm text-on-surface-variant uppercase">
            EARNARENA 2027
          </span>
          <span className="font-headline text-title-md text-on-surface truncate block">
            Starts at ₹{EARNARENA_CONFIG.feePerCategory} / Category
          </span>
        </div>
        <button
          type="button"
          onClick={() => onOpenArena()}
          className="px-5 py-2.5 rounded-lg bg-electric-pink text-on-electric-pink font-label text-label-lg uppercase whitespace-nowrap cursor-pointer shrink-0"
        >
          CHOOSE MY ARENA →
        </button>
      </div>
    </>
  );
}
