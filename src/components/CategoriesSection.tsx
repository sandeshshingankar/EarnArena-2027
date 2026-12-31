import React, { useState } from 'react';
import { ArrowRight, Code2, Megaphone, Sparkles, TrendingUp } from 'lucide-react';
import { ARENA_CATEGORIES, ArenaCategoryId } from '../data/earnArenaData';
import { ResilientImage } from './ResilientImage';
import { FindYourArenaQuiz } from './FindYourArenaQuiz';

interface CategoriesSectionProps {
  onOpenArena: (preset?: ArenaCategoryId) => void;
}

const TRACK_VISUALS: Record<
  ArenaCategoryId,
  {
    Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
    fxClass: string;
    microLabel: string;
    microTags: string[];
  }
> = {
  Coding: {
    Icon: Code2,
    fxClass: 'ea-skill-coding',
    microLabel: 'BUILD MODE',
    microTags: ['Web Apps', 'AI Workflows', 'Automation'],
  },
  Marketing: {
    Icon: Megaphone,
    fxClass: 'ea-skill-marketing',
    microLabel: 'VIRAL MODE',
    microTags: ['Reels', 'Brand Growth', 'Ad Copy'],
  },
  Sales: {
    Icon: TrendingUp,
    fxClass: 'ea-skill-sales',
    microLabel: 'CLOSER MODE',
    microTags: ['B2B Outreach', 'Pitching', 'Client Deals'],
  },
};

export function CategoriesSection({ onOpenArena }: CategoriesSectionProps) {
  const [hoveredTrack, setHoveredTrack] = useState<ArenaCategoryId | null>(null);

  return (
    <section
      id="categories"
      className="bg-surface-container-lowest py-16 lg:py-24 border-b border-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-deep-black border border-outline text-on-surface font-label text-label-md uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5 text-electric-cyan" aria-hidden="true" />
              SKILL ARENA • 03 TRACKS
            </span>
            <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface">
              PICK YOUR{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-cyan via-electric-pink to-electric-lime">
                SUPERPOWER.
              </span>
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant mt-2">
              Pick one track or stack Coding, Marketing, and Sales together — all 7 combinations supported.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenArena()}
            className="self-start md:self-auto px-4 py-2.5 rounded-lg border border-outline text-on-surface font-label text-xs uppercase hover:border-electric-pink hover:text-electric-pink transition-colors cursor-pointer whitespace-nowrap"
          >
            Combine Tracks →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {ARENA_CATEGORIES.map((category) => {
            const visual = TRACK_VISUALS[category.id];
            const Icon = visual.Icon;
            const isHovered = hoveredTrack === category.id;

            return (
              <article
                key={category.id}
                onMouseEnter={() => setHoveredTrack(category.id)}
                onMouseLeave={() => setHoveredTrack(null)}
                onFocus={() => setHoveredTrack(category.id)}
                onBlur={() => setHoveredTrack(null)}
                className={`interactive-card group relative bg-deep-black border-2 ${category.borderClass} rounded-2xl overflow-hidden flex flex-col justify-between ${visual.fxClass} ${
                  isHovered ? 'ea-skill-active' : ''
                }`}
              >
                {/* Unique track-reactive glow overlay */}
                <div className="ea-skill-fx-layer pointer-events-none" aria-hidden="true" />

                <div className="relative z-10">
                  <div className="relative overflow-hidden">
                    <ResilientImage
                      src={category.imageUrl}
                      fallbackSrc={category.fallbackImageUrl}
                      alt={category.imageAlt}
                      fallbackTitle={category.badgeText}
                      className="w-full h-52 object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-deep-black via-deep-black/25 to-transparent" />
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-deep-black/85 border border-outline-variant font-label text-[10px] uppercase tracking-wider text-on-surface">
                      <Icon className="w-3.5 h-3.5" aria-hidden={true} />
                      {visual.microLabel}
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <span
                      className={`inline-block px-3 py-1 rounded-full ${category.accentBgClass} ${category.accentTextClass} font-label text-label-sm uppercase`}
                    >
                      {category.badgeText}
                    </span>
                    <h3 className="font-headline text-headline-md text-on-surface">
                      {category.headline}
                    </h3>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {category.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {visual.microTags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded border border-outline-variant bg-surface-container-lowest font-label text-[11px] text-on-surface-variant"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="relative z-10 p-6 pt-0">
                  <button
                    type="button"
                    onClick={() => onOpenArena(category.id)}
                    className={`magnetic-btn w-full py-3.5 px-4 rounded-xl ${category.accentBgClass} ${category.accentTextClass} font-label text-label-lg uppercase hover:opacity-95 cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-2`}
                  >
                    <span>{category.ctaLabel.replace(' →', '')}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <FindYourArenaQuiz onOpenArena={onOpenArena} />
      </div>
    </section>
  );
}
