import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { ArenaCategoryId, HERO_IMAGE_URL } from '../data/earnArenaData';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onOpenArena: (preset?: ArenaCategoryId) => void;
}

export function HeroSection({ onOpenArena }: HeroSectionProps) {
  return (
    <section className="hero-surface border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col items-start gap-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-surface-container-lowest border border-electric-pink text-on-surface font-label text-label-md uppercase tracking-wider">
                CYPHRWEB × OUTS11 PRESENT
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-electric-purple text-on-electric-purple font-label text-label-md uppercase">
                EARNARENA 2027 • ENTER. COMPETE. EARN.
              </span>
            </div>

            <h1 className="font-display text-display-xl-mobile sm:text-display-lg lg:text-display-xl text-on-surface tracking-tight text-balance">
              YOUR SKILLS DESERVE MORE THAN JUST MARKS.
            </h1>

            <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
              Build real skills. Compete with students. Unlock exciting rewards and career opportunities.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenArena()}
                className="magnetic-btn inline-flex items-center justify-center gap-2 px-7 py-4 rounded-lg bg-electric-pink text-on-electric-pink font-label text-title-md uppercase hover:opacity-95 cursor-pointer whitespace-nowrap"
              >
                <span>I&apos;M IN — REGISTER NOW</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
              <a
                href="#rewards"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-lg bg-surface-container-lowest border border-electric-purple text-on-surface font-label text-title-md uppercase hover:bg-electric-purple hover:text-on-electric-purple transition-colors duration-150 whitespace-nowrap"
              >
                <span>EXPLORE THE REWARDS</span>
                <ArrowDown className="w-5 h-5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="interactive-card group bg-surface-container-lowest border border-electric-purple rounded-xl p-3">
              <div className="overflow-hidden rounded-lg">
                <ResilientImage
                  src={HERO_IMAGE_URL}
                  alt="Ambitious college students building technology, marketing campaigns, and startup pitches together"
                  loading="eager"
                  fallbackTitle="EARNARENA 2027 • CODING • MARKETING • SALES"
                  className="w-full h-64 sm:h-80 lg:h-96 object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
                <span className="font-label text-label-md text-on-surface uppercase">
                  Coding • Marketing • Sales
                </span>
                <span className="font-label text-label-md text-electric-pink uppercase">
                  4 Competitive Sprints
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
