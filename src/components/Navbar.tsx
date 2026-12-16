import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ArenaCategoryId, EARNARENA_CONFIG, NAV_LINKS } from '../data/earnArenaData';
import { ArenaLogoIcon, InstagramIcon, WhatsAppIcon } from './SocialIcons';

interface NavbarProps {
  onOpenArena: (preset?: ArenaCategoryId) => void;
  hasRegisteredPass?: boolean;
}

export function Navbar({ onOpenArena, hasRegisteredPass }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-deep-black/95 border-b border-outline-variant sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-3 min-w-0">
          <span
            className="w-10 h-10 rounded-lg pink-purple-cta flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <ArenaLogoIcon className="w-6 h-6 text-on-electric-pink" />
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-title-md text-on-surface tracking-tight truncate">
              EARNARENA 2027
            </span>
            <span className="font-label text-label-sm text-on-surface-variant truncate">
              CYPHRWEB × OUTS11
            </span>
          </div>
        </a>

        <nav
          className="hidden lg:flex items-center gap-6 font-label text-label-lg"
          aria-label="Primary Navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-on-surface-variant hover:text-on-surface transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href={EARNARENA_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow CyphrWeb on Instagram"
            className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface hover:border-electric-pink transition-colors duration-150"
          >
            <InstagramIcon className="w-5 h-5" />
          </a>
          <a
            href={EARNARENA_CONFIG.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Join EarnArena WhatsApp Community"
            className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface hover:border-whatsapp-green transition-colors duration-150"
          >
            <WhatsAppIcon className="w-5 h-5" />
          </a>
          <button
            type="button"
            onClick={() => onOpenArena()}
            className="magnetic-btn hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-electric-pink text-on-electric-pink font-label text-label-lg whitespace-nowrap hover:opacity-95 cursor-pointer shrink-0"
          >
            <span>{hasRegisteredPass ? 'MY ARENA PASS' : 'REGISTER NOW'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-surface-container-lowest border-t border-outline-variant px-4 py-5">
          <nav className="grid grid-cols-2 gap-3" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg border border-outline-variant bg-deep-black font-label text-label-md text-on-surface"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
