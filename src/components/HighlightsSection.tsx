import React from 'react';

export function HighlightsSection() {
  return (
    <section className="bg-deep-black py-12 lg:py-16 border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
          <div className="interactive-card bg-surface-container-lowest border border-outline-variant hover:border-electric-cyan rounded-xl p-5 flex flex-col justify-between">
            <span className="font-headline text-headline-lg text-electric-cyan tabular-nums">03</span>
            <span className="font-label text-label-md text-on-surface-variant uppercase mt-2">
              Competition Categories
            </span>
          </div>

          <div className="interactive-card bg-surface-container-lowest border border-outline-variant hover:border-electric-pink rounded-xl p-5 flex flex-col justify-between">
            <span className="font-headline text-headline-lg text-electric-pink tabular-nums">04</span>
            <span className="font-label text-label-md text-on-surface-variant uppercase mt-2">
              Competitive Sprints
            </span>
          </div>

          <div className="interactive-card bg-surface-container-lowest border border-outline-variant hover:border-bright-yellow rounded-xl p-5 flex flex-col justify-between">
            <span className="font-headline text-headline-lg text-bright-yellow tabular-nums">15 Days</span>
            <span className="font-label text-label-md text-on-surface-variant uppercase mt-2">
              Per Category, Per Sprint
            </span>
          </div>

          <div className="interactive-card bg-surface-container-lowest border border-outline-variant hover:border-vibrant-orange rounded-xl p-5 flex flex-col justify-between">
            <span className="font-headline text-title-lg text-on-surface">
              120 Students Can Win Rewards
            </span>
            <span className="font-body text-body-sm text-on-surface-variant mt-2">
              120 reward opportunities across four competitive sprints.
            </span>
          </div>

          <div className="interactive-card sm:col-span-2 lg:col-span-1 bg-electric-lime text-on-electric-lime rounded-xl p-5 flex flex-col justify-between">
            <span className="font-headline text-title-lg">Top 50 Performers</span>
            <span className="font-label text-label-md uppercase mt-2">Interview Opportunities</span>
          </div>
        </div>
      </div>
    </section>
  );
}
