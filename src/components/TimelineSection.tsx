import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Code2, Coffee, Megaphone, Sparkles } from 'lucide-react';
import { SPRINT_TIMELINE } from '../data/earnArenaData';

type TrackFilter = 'mkt-sales' | 'coding';

export function TimelineSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0.4);
  const [visibleCards, setVisibleCards] = useState<Set<number>>(() => new Set([1, 2]));
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('mkt-sales');

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) {
      setScrollProgress(1);
      setVisibleCards(new Set([1, 2]));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const num = Number((entry.target as HTMLElement).dataset.sprintNode);
          if (entry.isIntersecting && (num === 1 || num === 2)) {
            setVisibleCards((prev) => {
              const next = new Set(prev);
              next.add(num);
              return next;
            });
          }
        });
      },
      { threshold: 0.2 },
    );

    el.querySelectorAll('[data-sprint-node]').forEach((node) => observer.observe(node));

    let rafId = 0;
    const updateProgress = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const total = Math.max(rect.height + vh * 0.35, 1);
      const passed = Math.min(Math.max(vh * 0.72 - rect.top, 0), total);
      setScrollProgress(Number((passed / total).toFixed(3)));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        updateProgress();
        rafId = 0;
      });
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const isCoding = trackFilter === 'coding';

  return (
    <section
      ref={sectionRef}
      id="timeline"
      className="bg-deep-black py-16 lg:py-24 border-b border-outline-variant relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Clean Header + Strictly 2 Track Selector Buttons */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest border border-electric-cyan/60 text-electric-cyan font-label text-label-sm uppercase">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              Schedule
            </span>
            <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface">
              TWO{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-cyan via-electric-purple to-electric-pink">
                SPRINTS.
              </span>
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant">
              Select a track to view its Sprint 01 and Sprint 02 dates.
            </p>
          </div>

          <div
            className="flex flex-wrap sm:inline-flex max-w-full rounded-xl border border-outline-variant bg-surface-container-lowest p-1.5 gap-1.5 self-start lg:self-auto"
            role="group"
            aria-label="Select track schedule"
          >
            <button
              type="button"
              aria-pressed={trackFilter === 'mkt-sales'}
              onClick={() => setTrackFilter('mkt-sales')}
              data-testid="schedule-track-sales-marketing"
              className={`flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-lg font-label text-xs sm:text-sm uppercase transition-all cursor-pointer whitespace-nowrap ${
                trackFilter === 'mkt-sales'
                  ? 'bg-electric-pink text-white shadow-[0_0_20px_rgba(255,33,140,0.45)]'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <Megaphone className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Sales &amp; Marketing</span>
            </button>
            <button
              type="button"
              aria-pressed={trackFilter === 'coding'}
              onClick={() => setTrackFilter('coding')}
              data-testid="schedule-track-coding"
              className={`flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-lg font-label text-xs sm:text-sm uppercase transition-all cursor-pointer whitespace-nowrap ${
                trackFilter === 'coding'
                  ? 'bg-electric-cyan text-on-electric-cyan shadow-[0_0_20px_rgba(0,229,255,0.45)]'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <Code2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Coding</span>
            </button>
          </div>
        </div>

        {/* Scroll-Reactive Glowing Rail + 2 Clean Sprint Cards (Single Selected Track Only) */}
        <div className="relative">
          {/* Desktop Vertical Progress Rail */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-1 rounded-full bg-surface-container overflow-hidden"
          >
            <div
              className="w-full h-full origin-top rounded-full bg-gradient-to-b from-electric-cyan via-electric-purple to-electric-pink transition-transform duration-150 ease-out"
              style={{ transform: `scaleY(${scrollProgress})` }}
            />
          </div>

          {/* Mobile Horizontal Progress Rail */}
          <div
            aria-hidden="true"
            className="lg:hidden mb-5 w-full h-1.5 rounded-full bg-surface-container overflow-hidden"
          >
            <div
              className="w-full h-full origin-left rounded-full bg-gradient-to-r from-electric-cyan via-electric-purple to-electric-pink transition-transform duration-150 ease-out"
              style={{ transform: `scaleX(${scrollProgress})` }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 relative z-10">
            {SPRINT_TIMELINE.map((sprint) => {
              const isRevealed = visibleCards.has(sprint.sprintNumber);
              const dates = isCoding ? sprint.codingDates : sprint.marketingSalesDates;
              const breakDates = isCoding ? sprint.codingBreak : sprint.marketingSalesBreak;
              const trackLabel = isCoding ? 'Coding' : 'Sales & Marketing';
              const TrackIcon = isCoding ? Code2 : Megaphone;
              const accentClass = isCoding ? 'text-electric-cyan' : 'text-electric-pink';
              const innerBorder = isCoding ? 'border-electric-cyan/45' : 'border-electric-pink/45';

              return (
                <article
                  key={sprint.sprintLabel}
                  data-sprint-node={sprint.sprintNumber}
                  data-testid={`sprint-card-${sprint.sprintNumber}`}
                  className={`rounded-2xl border-2 ${sprint.cardBorderClass} bg-surface-container-lowest p-6 sm:p-8 flex flex-col justify-between gap-6 transition-all duration-500 ${
                    isRevealed ? 'opacity-100 translate-y-0' : 'opacity-80 translate-y-4'
                  }`}
                  style={{ boxShadow: isRevealed ? `0 0 36px ${sprint.glowRgba}` : undefined }}
                >
                  <div className="space-y-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-xs uppercase ${sprint.accentBgClass} ${sprint.accentTextClass}`}
                    >
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      {sprint.sprintLabel}
                    </span>
                    <h3 className="font-display text-headline-lg text-on-surface">
                      {sprint.title}
                    </h3>
                  </div>

                  {/* Single Selected Track Block */}
                  <div className={`rounded-xl border ${innerBorder} bg-deep-black p-5 sm:p-6 space-y-4`}>
                    <div className="flex items-center justify-between gap-3">
                      <span className={`inline-flex items-center gap-2 font-label text-xs sm:text-sm uppercase ${accentClass}`}>
                        <TrackIcon className="w-4 h-4" aria-hidden="true" />
                        {trackLabel}
                      </span>
                    </div>

                    <div className="font-display text-2xl sm:text-3xl font-bold text-on-surface tabular-nums">
                      {dates}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-outline-variant/60 text-xs sm:text-sm">
                      <span className="inline-flex items-center gap-1.5 text-on-surface-variant">
                        <Coffee className="w-4 h-4 text-bright-yellow" aria-hidden="true" />
                        Break
                      </span>
                      <span className="font-label uppercase text-bright-yellow tabular-nums">
                        {breakDates}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
