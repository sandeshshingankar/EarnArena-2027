/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ArenaCategoryId } from './data/earnArenaData';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MarqueeStrip } from './components/MarqueeStrip';
import { HighlightsSection } from './components/HighlightsSection';
import { RewardsSection } from './components/RewardsSection';
import { CategoriesSection } from './components/CategoriesSection';
import { TimelineSection } from './components/TimelineSection';
import { OpportunitiesAndIncentive } from './components/OpportunitiesAndIncentive';
import { CommunityAndPartners } from './components/CommunityAndPartners';
import { FaqAndFinalCta } from './components/FaqAndFinalCta';
import { Footer } from './components/Footer';
import { ArenaModal, SavedRegistration } from './components/ArenaModal';
import { RulesModal } from './components/RulesModal';

const STORAGE_KEY = 'earnarena_2027_registration';

export default function App() {
  const [arenaModalOpen, setArenaModalOpen] = useState(false);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<ArenaCategoryId[]>([]);
  const [savedRegistration, setSavedRegistration] = useState<SavedRegistration | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedRegistration) : null;
    } catch {
      return null;
    }
  });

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

  const handleSaveRegistration = (registration: SavedRegistration) => {
    setSavedRegistration(registration);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(registration));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleClearRegistration = () => {
    setSavedRegistration(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-deep-black text-on-surface">
      <Navbar onOpenArena={handleOpenArena} hasRegisteredPass={Boolean(savedRegistration)} />

      <main id="top" className="flex-1">
        <HeroSection onOpenArena={handleOpenArena} />
        <MarqueeStrip />
        <HighlightsSection />
        <RewardsSection onOpenArena={handleOpenArena} />
        <CategoriesSection onOpenArena={handleOpenArena} />
        <TimelineSection />
        <OpportunitiesAndIncentive onOpenArena={handleOpenArena} />
        <CommunityAndPartners />
        <FaqAndFinalCta onOpenArena={handleOpenArena} />
      </main>

      <Footer
        onOpenRules={() => setRulesModalOpen(true)}
        onOpenArena={handleOpenArena}
      />

      <ArenaModal
        isOpen={arenaModalOpen}
        onClose={() => setArenaModalOpen(false)}
        selectedCategories={selectedCategories}
        onToggleCategory={handleToggleCategory}
        savedRegistration={savedRegistration}
        onSaveRegistration={handleSaveRegistration}
        onClearRegistration={handleClearRegistration}
        onOpenRules={() => {
          setArenaModalOpen(false);
          setRulesModalOpen(true);
        }}
      />

      <RulesModal isOpen={rulesModalOpen} onClose={() => setRulesModalOpen(false)} />
    </div>
  );
}
