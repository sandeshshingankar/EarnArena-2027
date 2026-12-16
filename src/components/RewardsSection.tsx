import React from 'react';
import { ArenaCategoryId, GOA_REWARD_IMAGE_URL, SPRINT_REWARDS } from '../data/earnArenaData';
import { ResilientImage } from './ResilientImage';

interface RewardsSectionProps {
  onOpenArena: (preset?: ArenaCategoryId) => void;
}

export function RewardsSection({ onOpenArena }: RewardsSectionProps) {
  return (
    <section id="rewards" className="bg-deep-black py-16 lg:py-20 border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-10 max-w-3xl">
          <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
            YOUR HUSTLE DESERVES MORE THAN A CERTIFICATE.
          </h2>
          <p className="font-body text-body-lg text-on-surface-variant mt-3">
            Real challenges. Real achievements. Unforgettable experiences.
          </p>
        </div>

        <article className="interactive-card group bg-surface-container-lowest border-2 border-vibrant-orange rounded-xl overflow-hidden mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 overflow-hidden">
              <ResilientImage
                src={GOA_REWARD_IMAGE_URL}
                alt="Goa sunset beach road trip and palm trees experience for Sprint 04 winners"
                fallbackTitle="SPRINT 04 — GOA TRIP"
                className="w-full h-64 sm:h-80 lg:h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-bright-yellow text-on-bright-yellow font-label text-label-md uppercase mb-4">
                  SPRINT 04 — GOA TRIP
                </span>
                <h3 className="font-headline text-headline-lg text-on-surface mb-3 text-balance">
                  YOUR NEXT GOA TRIP COULD BE EARNED, NOT BOUGHT.
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  From your college desk to the beaches of Goa. 10 Coding, 10 Marketing, and 10 Sales winner opportunities (30 per Sprint).
                </p>
              </div>
              <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-between gap-3">
                <span className="font-label text-label-md text-bright-yellow uppercase">
                  30 Reward Opportunities
                </span>
                <button
                  type="button"
                  onClick={() => onOpenArena()}
                  className="magnetic-btn px-5 py-3 rounded-lg bg-vibrant-orange text-on-vibrant-orange font-label text-label-lg uppercase hover:opacity-95 cursor-pointer whitespace-nowrap"
                >
                  I&apos;M CHASING GOA →
                </button>
              </div>
            </div>
          </div>
        </article>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {SPRINT_REWARDS.map((reward) => (
            <article
              key={reward.id}
              className={`interactive-card group bg-surface-container-lowest border-2 ${reward.borderClass} rounded-xl overflow-hidden flex flex-col justify-between`}
            >
              <div>
                <div className="overflow-hidden">
                  <ResilientImage
                    src={reward.imageUrl}
                    alt={reward.imageAlt}
                    fallbackTitle={reward.badgeText}
                    className="w-full h-52 object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-full ${reward.badgeClass} font-label text-label-sm uppercase mb-3`}
                  >
                    {reward.badgeText}
                  </span>
                  <h3 className="font-headline text-headline-sm text-on-surface mb-2">
                    {reward.headline}
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {reward.description}
                  </p>
                </div>
              </div>
              <div
                className={`px-6 py-4 ${reward.footerClass} flex items-center justify-between font-label text-label-sm uppercase`}
              >
                <span>{reward.opportunities}</span>
                <span>{reward.sprintNumber}</span>
              </div>
            </article>
          ))}
        </div>

        <p className="font-body text-body-sm text-on-surface-variant mt-6">
          Total: 120 reward opportunities across 4 Sprints (10 Coding + 10 Marketing + 10 Sales per Sprint). Rewards are performance-based and subject to official competition rules and confirmed arrangements.
        </p>
      </div>
    </section>
  );
}
