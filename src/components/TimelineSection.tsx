import React, { useState } from 'react';
import { SPRINT_TIMELINE } from '../data/earnArenaData';

type TrackFilter = 'all' | 'marketing-sales' | 'coding';

export function TimelineSection() {
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('all');

  const toggleFilter = (target: 'marketing-sales' | 'coding') => {
    setTrackFilter((prev) => (prev === target ? 'all' : target));
  };

  return (
    <section id="timeline" className="bg-deep-black py-16 lg:py-20 border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-surface-container-lowest border border-outline text-on-surface font-label text-label-md uppercase mb-3">
              REGISTRATION: 01 JANUARY – 01 FEBRUARY 2027
            </span>
            <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface">
              4 SPRINTS. 15 DAYS EACH.
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-2">
              Competition runs <strong className="text-on-surface">02 February – 18 April 2027</strong>. Coding starts{' '}
              <strong className="text-on-surface">10 days after</strong> Marketing &amp; Sales in every Sprint, with{' '}
              <strong className="text-on-surface">2 break days</strong> between consecutive Sprints within each category.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0" role="group" aria-label="Filter timeline tracks">
            <button
              type="button"
              onClick={() => toggleFilter('marketing-sales')}
              aria-pressed={trackFilter === 'marketing-sales'}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border font-label text-label-sm uppercase cursor-pointer transition-colors duration-150 whitespace-nowrap ${
                trackFilter === 'marketing-sales'
                  ? 'bg-electric-pink/20 border-electric-pink text-on-surface'
                  : 'bg-surface-container-lowest border-electric-pink text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-electric-pink" aria-hidden="true" />
              <span>Marketing &amp; Sales</span>
            </button>
            <button
              type="button"
              onClick={() => toggleFilter('coding')}
              aria-pressed={trackFilter === 'coding'}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border font-label text-label-sm uppercase cursor-pointer transition-colors duration-150 whitespace-nowrap ${
                trackFilter === 'coding'
                  ? 'bg-electric-cyan/20 border-electric-cyan text-on-surface'
                  : 'bg-surface-container-lowest border-electric-cyan text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-electric-cyan" aria-hidden="true" />
              <span>Coding (+10 Days)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {SPRINT_TIMELINE.map((sprint) => (
            <article
              key={sprint.sprintLabel}
              className={`interactive-card bg-surface-container-lowest border ${sprint.cardBorderClass} rounded-xl p-6 flex flex-col justify-between gap-4`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`font-label text-label-md ${sprint.labelColorClass} uppercase`}>
                  {sprint.sprintLabel}
                </span>
                <span
                  className={`px-3 py-1 rounded-full ${sprint.rewardBadgeClass} font-label text-label-sm uppercase`}
                >
                  {sprint.rewardLabel}
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-on-surface">{sprint.title}</h3>
              <div className="space-y-2.5 tabular-nums">
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-deep-black border-l-4 border-electric-pink transition-opacity duration-150 ${
                    trackFilter === 'coding' ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  <span className="font-label text-label-md text-on-surface uppercase">
                    Marketing &amp; Sales (15 Days)
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {sprint.marketingSalesDates}
                  </span>
                </div>
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-deep-black border-l-4 border-electric-cyan transition-opacity duration-150 ${
                    trackFilter === 'marketing-sales' ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  <span className="font-label text-label-md text-on-surface uppercase">
                    Coding (15 Days)
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {sprint.codingDates}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
