import React, { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import {
  ArenaCategoryId,
  EARNARENA_CONFIG,
  NAV_LINKS,
} from '../data/earnArenaData';
import { InteractiveEarnArenaLogo } from './InteractiveEarnArenaLogo';
import { InstagramIcon, WhatsAppIcon } from './SocialIcons';

interface NavbarProps {
  onOpenArena: (preset?: ArenaCategoryId) => void;
}

export function Navbar({ onOpenArena }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="bg-deep-black/95 border-b border-outline-variant sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-[82px] sm:min-h-[96px] xl:min-h-[104px] py-1.5 flex items-center justify-between gap-2 sm:gap-4">
        <InteractiveEarnArenaLogo />

        <nav
          className="hidden lg:flex items-center gap-4 xl:gap-6 font-label text-label-lg"
          aria-label="Primary Navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-2 text-on-surface-variant hover:text-on-surface transition-colors duration-150 whitespace-nowrap shrink-0 rounded-md"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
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
            className="magnetic-btn ea-register-btn hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-label text-label-lg whitespace-nowrap cursor-pointer shrink-0"
          >
            <span className="relative z-10">Register Now</span>
          </button>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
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
        <div
          id="mobile-navigation-drawer"
          className="lg:hidden bg-surface-container-lowest border-t border-outline-variant px-4 py-5 space-y-3"
        >
          <nav className="grid grid-cols-2 gap-3" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] flex items-center justify-center px-3 py-2.5 rounded-lg border border-outline-variant bg-deep-black font-label text-label-md text-on-surface text-center hover:border-electric-purple transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenArena();
            }}
            className="ea-register-btn w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-label text-label-lg uppercase whitespace-nowrap cursor-pointer"
          >
            <span className="relative z-10">Register Now</span>
          </button>
        </div>
      )}
    </header>
  );
}

