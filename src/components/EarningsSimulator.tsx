import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Info, Sparkles } from 'lucide-react';
import { ArenaCategoryId } from '../data/earnArenaData';

interface EarningsSimulatorProps {
  onOpenArena: (preset?: ArenaCategoryId) => void;
}

const TRACK_DEFAULTS: Record<
  ArenaCategoryId,
  {
    label: string;
    defaultProjects: number;
    defaultPayout: number;
    payoutStep: number;
    minPayout: number;
    maxPayout: number;
    exampleNote: string;
    accentText: string;
    accentBorder: string;
    accentBg: string;
  }
> = {
  Coding: {
    label: 'Coding',
    defaultProjects: 2,
    defaultPayout: 5500,
    payoutStep: 500,
    minPayout: 1000,
    maxPayout: 15000,
    exampleNote: 'Hypothetical website / AI workflow build payout assumption',
    accentText: 'text-electric-cyan',
    accentBorder: 'border-electric-cyan',
    accentBg: 'bg-electric-cyan text-on-electric-cyan',
  },
  Marketing: {
    label: 'Marketing',
    defaultProjects: 3,
    defaultPayout: 3500,
    payoutStep: 500,
    minPayout: 1000,
    maxPayout: 12000,
    exampleNote: 'Hypothetical content / campaign retainer assumption',
    accentText: 'text-electric-pink',
    accentBorder: 'border-electric-pink',
    accentBg: 'bg-electric-pink text-on-electric-pink',
  },
  Sales: {
    label: 'Sales',
    defaultProjects: 4,
    defaultPayout: 3000,
    payoutStep: 500,
    minPayout: 500,
    maxPayout: 12000,
    exampleNote: 'Hypothetical closed-deal commission assumption',
    accentText: 'text-electric-lime',
    accentBorder: 'border-electric-lime',
    accentBg: 'bg-electric-lime text-on-electric-lime',
  },
};

export function EarningsSimulator({ onOpenArena }: EarningsSimulatorProps) {
  const [track, setTrack] = useState<ArenaCategoryId>('Coding');
  const [projects, setProjects] = useState<number>(TRACK_DEFAULTS.Coding.defaultProjects);
  const [payoutPerProject, setPayoutPerProject] = useState<number>(
    TRACK_DEFAULTS.Coding.defaultPayout,
  );

  const meta = TRACK_DEFAULTS[track];

  const handleSelectTrack = (next: ArenaCategoryId) => {
    setTrack(next);
    setProjects(TRACK_DEFAULTS[next].defaultProjects);
    setPayoutPerProject(TRACK_DEFAULTS[next].defaultPayout);
  };

  const totalEstimate = useMemo(
    () => projects * payoutPerProject,
    [projects, payoutPerProject],
  );
  const clearsMilestone = totalEstimate >= 10000;
  const milestonePct = Math.min(Math.round((totalEstimate / 15000) * 100), 100);

  return (
    <section
      id="simulator"
      className="bg-surface-container-lowest py-16 lg:py-24 border-b border-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-3xl space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-deep-black border border-bright-yellow/60 font-label text-label-sm uppercase text-bright-yellow">
            <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
            HYPOTHETICAL EARNINGS SIMULATOR
          </span>
          <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface">
            MODEL YOUR{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-bright-yellow via-electric-lime to-electric-cyan">
              WHAT-IF POTENTIAL.
            </span>
          </h2>
          <p className="font-body text-body-lg text-on-surface-variant">
            Opportunity to earn ₹10,000+ from paid work. Play with hypothetical numbers to see potential earnings based on performance and client work (not guaranteed).
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Controls */}
          <div className="lg:col-span-7 rounded-2xl border-2 border-outline-variant bg-deep-black p-6 sm:p-8 space-y-7">
            {/* Track Switcher */}
            <div className="space-y-2.5">
              <span className="font-label text-xs uppercase tracking-wider text-on-surface-variant">
                1. Pick a Track (Hypothetical Scenario)
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {(['Coding', 'Marketing', 'Sales'] as ArenaCategoryId[]).map((id) => {
                  const active = track === id;
                  const cfg = TRACK_DEFAULTS[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectTrack(id)}
                      className={`py-3 px-3 rounded-xl border-2 font-label text-xs sm:text-sm uppercase transition-colors cursor-pointer ${
                        active
                          ? `${cfg.accentBorder} bg-surface-container-lowest ${cfg.accentText}`
                          : 'border-outline-variant bg-surface-container-lowest/50 text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
              <p className="font-body text-xs text-on-surface-variant/85">{meta.exampleNote}</p>
            </div>

            {/* Projects Slider */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="sim-projects"
                  className="font-label text-xs uppercase tracking-wider text-on-surface-variant"
                >
                  2. Assumed Paid Projects Completed
                </label>
                <span className={`font-display text-2xl font-bold tabular-nums ${meta.accentText}`}>
                  {projects}
                </span>
              </div>
              <input
                id="sim-projects"
                type="range"
                min={0}
                max={8}
                step={1}
                value={projects}
                onChange={(e) => setProjects(Number(e.target.value))}
                className="w-full accent-electric-pink cursor-pointer h-2 rounded-lg bg-surface-container"
              />
              <div className="flex justify-between text-[11px] font-body text-on-surface-variant tabular-nums">
                <span>0 projects</span>
                <span>4 projects</span>
                <span>8 projects</span>
              </div>
            </div>

            {/* Payout Slider */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="sim-payout"
                  className="font-label text-xs uppercase tracking-wider text-on-surface-variant"
                >
                  3. Assumed Payout per Project (₹)
                </label>
                <span className={`font-display text-2xl font-bold tabular-nums ${meta.accentText}`}>
                  ₹{payoutPerProject.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                id="sim-payout"
                type="range"
                min={meta.minPayout}
                max={meta.maxPayout}
                step={meta.payoutStep}
                value={payoutPerProject}
                onChange={(e) => setPayoutPerProject(Number(e.target.value))}
                className="w-full accent-bright-yellow cursor-pointer h-2 rounded-lg bg-surface-container"
              />
              <div className="flex justify-between text-[11px] font-body text-on-surface-variant tabular-nums">
                <span>₹{meta.minPayout.toLocaleString('en-IN')}</span>
                <span>₹{Math.round((meta.minPayout + meta.maxPayout) / 2).toLocaleString('en-IN')}</span>
                <span>₹{meta.maxPayout.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Output Card */}
          <div className={`lg:col-span-5 rounded-2xl border-2 ${meta.accentBorder} bg-deep-black p-6 sm:p-8 flex flex-col justify-between gap-6`}>
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-xs uppercase tracking-wider text-on-surface-variant">
                  Illustrative Total
                </span>
                <span className="px-2 py-0.5 rounded border border-outline-variant bg-surface-container-lowest font-label text-[10px] uppercase text-bright-yellow">
                  Hypothetical
                </span>
              </div>

              <div className="space-y-1">
                <div className={`font-display text-5xl sm:text-6xl font-bold tabular-nums leading-none ${meta.accentText}`}>
                  ₹{totalEstimate.toLocaleString('en-IN')}
                </div>
                <p className="font-body text-sm text-on-surface-variant tabular-nums">
                  {projects} assumed {projects === 1 ? 'project' : 'projects'} × ₹
                  {payoutPerProject.toLocaleString('en-IN')} each
                </p>
              </div>

              {/* Milestone bar vs ₹10,000 opportunity mark */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs font-label">
                  <span className="text-on-surface-variant uppercase">vs. ₹10,000+ Benchmark</span>
                  <span className={clearsMilestone ? 'text-electric-lime' : 'text-bright-yellow'}>
                    {clearsMilestone ? 'Above ₹10K benchmark' : 'Below ₹10K benchmark'}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden relative">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-electric-purple via-electric-pink to-bright-yellow transition-all duration-300"
                    style={{ width: `${milestonePct}%` }}
                  />
                  {/* Marker at ₹10,000 / ₹15,000 = 66.6% */}
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-0.5 bg-white/80"
                    style={{ left: '66.6%' }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-3.5 flex items-start gap-2.5 text-xs font-body text-on-surface-variant">
                <Info className="w-4 h-4 text-bright-yellow shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-on-surface">Assumptions only — NOT a guarantee:</strong>{' '}
                  This calculator uses user-adjustable hypothetical figures. Actual earnings depend entirely on performance, verified paid client work, and project scope.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenArena(track)}
              className={`magnetic-btn w-full py-4 px-5 rounded-xl font-label text-label-lg uppercase inline-flex items-center justify-center gap-2 hover:opacity-95 cursor-pointer ${meta.accentBg}`}
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Start With {track}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
