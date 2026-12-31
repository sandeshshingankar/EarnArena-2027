/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { ArenaCategoryId } from './data/earnArenaData';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MarqueeStrip } from './components/MarqueeStrip';
import { LiveArenaPulse } from './components/LiveArenaPulse';
import { HighlightsSection } from './components/HighlightsSection';
import { RewardsSection } from './components/RewardsSection';
import { CategoriesSection } from './components/CategoriesSection';
import { TimelineSection } from './components/TimelineSection';
import { EarningsSimulator } from './components/EarningsSimulator';
import { OpportunitiesAndIncentive } from './components/OpportunitiesAndIncentive';
import { CommunityAndPartners } from './components/CommunityAndPartners';
import { FaqAndFinalCta } from './components/FaqAndFinalCta';
import { Footer } from './components/Footer';
import { ArenaModal } from './components/ArenaModal';
import { RulesModal } from './components/RulesModal';
import { ArenaChatWidget } from './components/ArenaChatWidget';
import { PrivacyModal } from './components/PrivacyModal';
import { AdminPanel } from './components/AdminPanel';
import { MouseColorEffect } from './components/MouseColorEffect';
import { LogoRevealIntro } from './components/LogoRevealIntro';

export default function App() {
  const [arenaModalOpen, setArenaModalOpen] = useState(false);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<ArenaCategoryId[]>([]);
  const [easterEggVisible, setEasterEggVisible] = useState(false);

  useEffect(() => {
    const syncAdminFromUrl = () => {
      if (window.location.hash === '#admin' || window.location.pathname === '/admin') {
        setAdminPanelOpen(true);
      }
    };
    syncAdminFromUrl();
    window.addEventListener('hashchange', syncAdminFromUrl);
    return () => window.removeEventListener('hashchange', syncAdminFromUrl);
  }, []);

  // Subtle keyboard Easter egg: typing "ARENA" anywhere outside inputs reveals a fun secret toast
  useEffect(() => {
    let buffer = '';
    let hideTimer: number | null = null;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key.length !== 1) return;
      buffer = (buffer + e.key.toUpperCase()).slice(-5);
      if (buffer === 'ARENA') {
        buffer = '';
        setEasterEggVisible(true);
        if (hideTimer !== null) window.clearTimeout(hideTimer);
        hideTimer = window.setTimeout(() => setEasterEggVisible(false), 3200);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (hideTimer !== null) window.clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: fine)').matches;

    if (prefersReducedMotion || !hasFinePointer) return;

    const cards = Array.from(document.querySelectorAll<HTMLElement>('.interactive-card'));
    const cleanups: Array<() => void> = [];

    cards.forEach((card) => {
      const onMove = (e: MouseEvent) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-4px)`;
      };
      const onLeave = () => {
        card.style.transform = '';
      };
      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        card.removeEventListener('mousemove', onMove);
        card.removeEventListener('mouseleave', onLeave);
      });
    });

    const buttons = Array.from(document.querySelectorAll<HTMLElement>('.magnetic-btn'));
    buttons.forEach((btn) => {
      const onMove = (e: MouseEvent) => {
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      };
      const onLeave = () => {
        btn.style.transform = '';
      };
      btn.addEventListener('mousemove', onMove);
      btn.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        btn.removeEventListener('mousemove', onMove);
        btn.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  // Cinematic 3D depth scroll-reveal for landing sections
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.ea-scroll-reveal'));
    if (nodes.length === 0) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const handleOpenArena = (preset?: ArenaCategoryId) => {
    if (preset) {
      setSelectedCategories([preset]);
    }
    setArenaModalOpen(true);
  };

  const handleToggleCategory = (category: ArenaCategoryId) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((item) => item !== category) : [...prev, category],
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-deep-black text-on-surface">
      <a
        href="#top"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:rounded-lg focus:border-2 focus:border-electric-cyan focus:bg-deep-black focus:px-4 focus:py-2.5 focus:font-label focus:text-sm focus:uppercase focus:text-electric-cyan focus:shadow-[0_0_24px_rgba(0,229,255,0.45)]"
      >
        Skip to main content
      </a>
      <MouseColorEffect />
      <LogoRevealIntro />
      <Navbar onOpenArena={handleOpenArena} />

      <main id="top" tabIndex={-1} className="flex-1 focus:outline-none">
        <HeroSection onOpenArena={handleOpenArena} />
        <MarqueeStrip />
        <div className="ea-scroll-reveal">
          <LiveArenaPulse onClaimSpot={handleOpenArena} />
        </div>
        <div className="ea-scroll-reveal">
          <HighlightsSection />
        </div>
        <div className="ea-scroll-reveal">
          <RewardsSection onOpenArena={handleOpenArena} />
        </div>
        <div className="ea-scroll-reveal">
          <CategoriesSection onOpenArena={handleOpenArena} />
        </div>
        <div className="ea-scroll-reveal">
          <TimelineSection />
        </div>
        <div className="ea-scroll-reveal">
          <EarningsSimulator onOpenArena={handleOpenArena} />
        </div>
        <div className="ea-scroll-reveal">
          <OpportunitiesAndIncentive onOpenArena={handleOpenArena} />
        </div>
        <div className="ea-scroll-reveal">
          <CommunityAndPartners />
        </div>
        <div className="ea-scroll-reveal">
          <FaqAndFinalCta onOpenArena={handleOpenArena} />
        </div>
      </main>

      <Footer
        onOpenRules={() => setRulesModalOpen(true)}
        onOpenArena={handleOpenArena}
        onOpenPrivacy={() => setPrivacyModalOpen(true)}
        onOpenAdmin={() => setAdminPanelOpen(true)}
        onOpenChat={() => setChatOpen(true)}
        chatOpen={chatOpen}
      />

      <ArenaModal
        isOpen={arenaModalOpen}
        onClose={() => setArenaModalOpen(false)}
        selectedCategories={selectedCategories}
        onToggleCategory={handleToggleCategory}
      />

      <RulesModal isOpen={rulesModalOpen} onClose={() => setRulesModalOpen(false)} />

      <ArenaChatWidget
        isOpen={chatOpen}
        onOpenChange={setChatOpen}
        onOpenRegister={handleOpenArena}
        onOpenPrivacy={() => setPrivacyModalOpen(true)}
      />

      <PrivacyModal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
      />

      <AdminPanel
        isOpen={adminPanelOpen}
        onClose={() => {
          setAdminPanelOpen(false);
          if (window.location.hash === '#admin') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
        }}
      />

      {easterEggVisible && (
        <div
          role="status"
          aria-live="polite"
          className="ea-egg-toast fixed bottom-6 left-1/2 z-[70] inline-flex items-center gap-2 rounded-full border border-bright-yellow bg-deep-black/95 px-5 py-2.5 text-xs sm:text-sm font-label uppercase text-bright-yellow shadow-[0_0_28px_rgba(255,214,10,0.45)] pointer-events-none"
        >
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Secret unlocked! Tap the main golden logo star 5× for the Arena Fanfare!</span>
        </div>
      )}
    </div>
  );
}
