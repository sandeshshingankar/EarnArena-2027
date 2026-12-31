import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react';
import { ArenaCategoryId, HERO_FALLBACK_URL, HERO_IMAGE_URL } from '../data/earnArenaData';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onOpenArena: (preset?: ArenaCategoryId) => void;
}

const LAUNCH_TIMESTAMP_MS = new Date('2027-01-21T00:00:00+05:30').getTime();

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLive: boolean;
}

function getCountdownParts(): CountdownParts {
  const diff = LAUNCH_TIMESTAMP_MS - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isLive: false };
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function HeroSection({ onOpenArena }: HeroSectionProps) {
  const [countdown, setCountdown] = useState<CountdownParts>(() => getCountdownParts());

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdownParts());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const units = [
    { label: 'Days', value: String(countdown.days), colorClass: 'text-electric-cyan' },
    { label: 'Hours', value: pad2(countdown.hours), colorClass: 'text-electric-pink' },
    { label: 'Mins', value: pad2(countdown.minutes), colorClass: 'text-electric-purple' },
    { label: 'Secs', value: pad2(countdown.seconds), colorClass: 'text-bright-yellow' },
  ];

  return (
    <section className="hero-surface border-b border-outline-variant relative overflow-hidden">
      {/* Lightweight ambient hero particles */}
      <div className="pointer-events-none select-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <span
          className="ea-earning-spark absolute w-2 h-2 rounded-full bg-electric-cyan"
          style={{ top: '14%', left: '8%', boxShadow: '0 0 14px #00E5FF', '--spark-dur': '3.4s', '--spark-delay': '0s' } as React.CSSProperties}
        />
        <span
          className="ea-earning-spark absolute w-2.5 h-2.5 rounded-full bg-electric-pink"
          style={{ top: '28%', left: '48%', boxShadow: '0 0 16px #FF218C', '--spark-dur': '4.1s', '--spark-delay': '0.8s' } as React.CSSProperties}
        />
        <span
          className="ea-earning-spark absolute w-2 h-2 rounded-full bg-bright-yellow"
          style={{ bottom: '22%', left: '18%', boxShadow: '0 0 14px #FFD60A', '--spark-dur': '3.8s', '--spark-delay': '0.4s' } as React.CSSProperties}
        />
        <span
          className="ea-earning-spark absolute w-2 h-2 rounded-full bg-electric-purple"
          style={{ bottom: '18%', right: '14%', boxShadow: '0 0 16px #9146FF', '--spark-dur': '4.5s', '--spark-delay': '1.2s' } as React.CSSProperties}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col items-start gap-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-surface-container-lowest border border-electric-pink text-on-surface font-label text-label-md uppercase tracking-wider">
                CYPHRWEB × OUTS11 PRESENT
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-electric-purple text-on-electric-purple font-label text-label-md uppercase">
                EARNARENA 2027 • A SIDE INCOME MARATHON
              </span>
            </div>

            <h1 className="font-display text-display-xl-mobile sm:text-display-lg lg:text-display-xl text-on-surface tracking-tight text-balance">
              YOUR SKILLS DESERVE{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-cyan via-bright-yellow to-electric-pink">
                MORE THAN JUST MARKS.
              </span>
            </h1>

            <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
              Build real skills. Compete online with students — organized from Pune, Maharashtra. Opportunity to earn ₹10,000+ from paid work, plus exciting rewards and career opportunities.
            </p>

            {/* Futuristic Animated Launch Countdown */}
            <div
              className="w-full max-w-lg rounded-2xl border border-electric-purple/55 bg-deep-black/75 p-3.5 sm:p-4 space-y-2.5 shadow-[0_0_32px_rgba(145,70,255,0.18)]"
              aria-label="Countdown to EarnArena 2027 kickoff"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-label uppercase tracking-wider">
                <span className="inline-flex items-center gap-1.5 text-electric-cyan">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  {countdown.isLive ? 'Arena Is Live' : 'Kickoff Countdown'}
                </span>
                <span className="text-on-surface-variant tabular-nums">21 Jan 2027</span>
              </div>

              {countdown.isLive ? (
                <div className="py-2 text-center font-display text-xl sm:text-2xl font-bold uppercase text-transparent bg-clip-text bg-gradient-to-r from-electric-cyan via-bright-yellow to-electric-pink">
                  EarnArena 2027 Is Live!
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {units.map((unit) => (
                    <div
                      key={unit.label}
                      className="ea-countdown-tile rounded-xl border border-outline-variant/80 px-2 py-2.5 sm:py-3 text-center"
                    >
                      <div
                        className={`font-display text-2xl sm:text-3xl font-bold leading-none tabular-nums ${unit.colorClass}`}
                      >
                        {unit.value}
                      </div>
                      <div className="mt-1 font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onOpenArena()}
                className="magnetic-btn ea-register-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-4 rounded-xl font-label text-title-md uppercase cursor-pointer whitespace-nowrap"
              >
                <span className="relative z-10">Register Now</span>
                <ArrowRight className="w-5 h-5 relative z-10 shrink-0" aria-hidden="true" />
              </button>
              <a
                href="#rewards"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-surface-container-lowest border border-electric-purple text-on-surface font-label text-title-md uppercase hover:bg-electric-purple hover:text-on-electric-purple transition-colors duration-150 whitespace-nowrap"
              >
                <span>Explore Rewards</span>
                <ArrowDown className="w-5 h-5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="interactive-card group bg-surface-container-lowest border border-electric-purple rounded-xl p-3 shadow-[0_0_40px_rgba(145,70,255,0.2)]">
              <div className="overflow-hidden rounded-lg">
                <ResilientImage
                  src={HERO_IMAGE_URL}
                  fallbackSrc={HERO_FALLBACK_URL}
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
                  100% Online • 2 Sprints
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

