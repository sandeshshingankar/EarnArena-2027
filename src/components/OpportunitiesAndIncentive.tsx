import React from 'react';
import { ArrowRight, Award, Briefcase, CheckCircle2 } from 'lucide-react';
import { TOP_50_IMAGE_URL } from '../data/earnArenaData';
import { ResilientImage } from './ResilientImage';
import { AchievementPreview } from './AchievementPreview';

interface OpportunitiesAndIncentiveProps {
  onOpenArena: () => void;
}

const FLOATING_COINS = [
  { top: '8%', right: '8%', size: 32, dur: '4.4s', delay: '0s', drift: '8px' },
  { top: '26%', right: '2%', size: 22, dur: '5.1s', delay: '0.6s', drift: '-6px' },
  { bottom: '18%', left: '4%', size: 26, dur: '4.8s', delay: '0.3s', drift: '10px' },
  { top: '12%', left: '42%', size: 18, dur: '3.9s', delay: '1.1s', drift: '-5px' },
  { bottom: '10%', right: '16%', size: 24, dur: '5.4s', delay: '0.9s', drift: '7px' },
];

const SPARK_DOTS = [
  { top: '16%', left: '14%', color: '#FFD60A', dur: '2.6s', delay: '0s' },
  { top: '42%', right: '12%', color: '#00E5FF', dur: '3.2s', delay: '0.5s' },
  { bottom: '28%', right: '28%', color: '#FF218C', dur: '2.8s', delay: '0.9s' },
  { bottom: '12%', left: '34%', color: '#C6FF00', dur: '3.5s', delay: '0.2s' },
  { top: '6%', right: '28%', color: '#FFFFFF', dur: '2.9s', delay: '0.7s' },
];

export function OpportunitiesAndIncentive({ onOpenArena }: OpportunitiesAndIncentiveProps) {
  return (
    <section
      id="opportunities"
      className="bg-deep-black py-16 lg:py-24 border-b border-outline-variant relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Highlight Banner with Animated Floating Coins & Particles */}
        <div className="relative rounded-2xl border-2 border-bright-yellow/55 bg-gradient-to-br from-[#1B142C] via-[#120F1D] to-[#23190B] p-6 sm:p-8 lg:p-10 overflow-hidden shadow-[0_0_48px_rgba(255,214,10,0.16)]">
          <div className="pointer-events-none select-none absolute inset-0" aria-hidden="true">
            {FLOATING_COINS.map((coin, idx) => (
              <span
                key={idx}
                className="ea-coin-float absolute rounded-full border border-bright-yellow/80 bg-gradient-to-br from-[#FFF199] via-[#FFD60A] to-[#D97706] flex items-center justify-center font-display font-bold text-[#3D2500] shadow-[0_0_18px_rgba(255,214,10,0.55)]"
                style={
                  {
                    top: coin.top,
                    right: coin.right,
                    bottom: coin.bottom,
                    left: coin.left,
                    width: `${coin.size}px`,
                    height: `${coin.size}px`,
                    fontSize: `${Math.round(coin.size * 0.52)}px`,
                    '--coin-dur': coin.dur,
                    '--coin-delay': coin.delay,
                    '--cx-drift': coin.drift,
                  } as React.CSSProperties
                }
              >
                ₹
              </span>
            ))}
            {SPARK_DOTS.map((sp, idx) => (
              <span
                key={`spark-${idx}`}
                className="ea-earning-spark absolute w-2 h-2 rounded-full"
                style={
                  {
                    top: sp.top,
                    right: sp.right,
                    bottom: sp.bottom,
                    left: sp.left,
                    backgroundColor: sp.color,
                    boxShadow: `0 0 12px ${sp.color}`,
                    '--spark-dur': sp.dur,
                    '--spark-delay': sp.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-deep-black/90 border border-bright-yellow/70 text-bright-yellow font-label text-label-sm uppercase">
                <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                Earning &amp; Career Opportunities
              </span>
              <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface leading-tight">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-bright-yellow via-electric-lime to-electric-cyan">
                  Opportunity to earn ₹10,000+
                </span>
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
                Represents potential participant earnings from paid work — depends on performance and client work (not guaranteed).
              </p>

              <ul className="space-y-3 text-sm sm:text-base font-body text-on-surface">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-electric-lime shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong className="text-bright-yellow">60 reward recipients:</strong>{' '}
                    Each sprint offers a reward from the five-reward lineup across the two sprints.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-electric-pink shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong className="text-electric-pink">50 interview-call opportunities:</strong>{' '}
                    For eligible performers across the competition.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-electric-cyan shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Expert guidance &amp; portfolio:</strong> Work on real-world projects, improve practical skills, and build a strong resume and portfolio.
                  </span>
                </li>
              </ul>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={onOpenArena}
                  className="magnetic-btn ea-register-btn inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-label text-label-lg uppercase cursor-pointer whitespace-nowrap"
                >
                  <span className="relative z-10">Register Now</span>
                  <ArrowRight className="w-4 h-4 relative z-10" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border-2 border-electric-pink/60 overflow-hidden bg-deep-black/95 shadow-[0_0_28px_rgba(255,33,140,0.2)]">
                <ResilientImage
                  src={TOP_50_IMAGE_URL}
                  alt="Career interview preparation and portfolio showcase"
                  fallbackTitle="50 INTERVIEW-CALL OPPORTUNITIES"
                  className="w-full h-64 sm:h-72 object-cover"
                />
                <div className="p-4 flex items-center justify-between gap-3 border-t border-outline-variant">
                  <span className="inline-flex items-center gap-1.5 font-label text-xs uppercase text-bright-yellow">
                    <Award className="w-4 h-4" aria-hidden="true" />
                    Merit-Based Shortlist
                  </span>
                  <span className="font-body text-xs text-on-surface-variant">
                    50 interview-call opportunities
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clearly labeled Achievement Preview (Portfolio & Resume example) */}
        <AchievementPreview />
      </div>
    </section>
  );
}
