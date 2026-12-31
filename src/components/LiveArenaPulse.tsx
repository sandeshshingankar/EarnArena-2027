import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Check,
  Code2,
  Megaphone,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  ARENA_PULSE_CATEGORIES,
  type ArenaPulseResponse,
} from '../../shared/arenaPulse';
import type { ArenaCategoryId } from '../data/earnArenaData';

interface LiveArenaPulseProps {
  onClaimSpot: (category?: ArenaCategoryId) => void;
}

interface TrackStyleConfig {
  id: ArenaCategoryId;
  label: string;
  tagline: string;
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  borderActive: string;
  borderIdle: string;
  iconBg: string;
  iconColor: string;
  iconGlow: string;
  barFill: string;
  accentText: string;
  badgeBg: string;
}

const TRACK_CONFIGS: readonly TrackStyleConfig[] = [
  {
    id: 'Coding',
    label: 'Coding',
    tagline: 'Web apps, AI & automation',
    Icon: Code2,
    borderActive: 'border-electric-purple shadow-[0_0_24px_rgba(145,70,255,0.34)]',
    borderIdle: 'border-electric-purple/40 hover:border-electric-purple/80',
    iconBg: 'bg-electric-purple/20 border-electric-purple/60',
    iconColor: 'text-electric-purple',
    iconGlow: 'shadow-[0_0_18px_rgba(145,70,255,0.5)]',
    barFill: 'bg-gradient-to-r from-electric-purple to-electric-cyan',
    accentText: 'text-electric-purple',
    badgeBg: 'bg-electric-purple text-on-electric-purple',
  },
  {
    id: 'Marketing',
    label: 'Marketing',
    tagline: 'Reels, growth & ad copy',
    Icon: Megaphone,
    borderActive: 'border-electric-pink shadow-[0_0_24px_rgba(255,33,140,0.34)]',
    borderIdle: 'border-electric-pink/40 hover:border-electric-pink/80',
    iconBg: 'bg-electric-pink/20 border-electric-pink/60',
    iconColor: 'text-electric-pink',
    iconGlow: 'shadow-[0_0_18px_rgba(255,33,140,0.5)]',
    barFill: 'bg-gradient-to-r from-electric-pink to-electric-purple',
    accentText: 'text-electric-pink',
    badgeBg: 'bg-electric-pink text-on-electric-pink',
  },
  {
    id: 'Sales',
    label: 'Sales',
    tagline: 'Outreach, pitching & closing',
    Icon: TrendingUp,
    borderActive: 'border-bright-yellow shadow-[0_0_24px_rgba(255,214,10,0.3)]',
    borderIdle: 'border-bright-yellow/40 hover:border-bright-yellow/80',
    iconBg: 'bg-bright-yellow/18 border-bright-yellow/60',
    iconColor: 'text-bright-yellow',
    iconGlow: 'shadow-[0_0_18px_rgba(255,214,10,0.45)]',
    barFill: 'bg-gradient-to-r from-bright-yellow to-electric-pink',
    accentText: 'text-bright-yellow',
    badgeBg: 'bg-bright-yellow text-on-bright-yellow',
  },
];

const POLL_INTERVAL_MS = 30_000;

function useAnimatedCount(target: number | null, reducedMotion: boolean): number {
  const [displayed, setDisplayed] = useState<number>(target ?? 0);
  const currentRef = useRef<number>(target ?? 0);

  useEffect(() => {
    if (target === null) return;
    if (reducedMotion) {
      currentRef.current = target;
      setDisplayed(target);
      return;
    }

    const from = currentRef.current;
    const to = target;
    if (from === to) {
      setDisplayed(to);
      return;
    }

    const durationMs = 520;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(from + (to - from) * eased);
      currentRef.current = value;
      setDisplayed(value);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, reducedMotion]);

  return target === null ? 0 : displayed;
}

interface PulseSparkleBurst {
  id: number;
  dx: number;
  dy: number;
  color: string;
}

function PulseCategoryTile({
  track,
  count,
  capacity,
  available,
  loading,
  selected,
  reducedMotion,
  sparkleTick,
  onSelect,
}: {
  track: TrackStyleConfig;
  count: number | null;
  capacity: number | null;
  available: boolean;
  loading: boolean;
  selected: boolean;
  reducedMotion: boolean;
  sparkleTick: number;
  onSelect: () => void;
}) {
  const animatedCount = useAnimatedCount(available ? count : null, reducedMotion);
  const [burst, setBurst] = useState<PulseSparkleBurst[]>([]);
  const lastSparkleTickRef = useRef(0);

  useEffect(() => {
    if (sparkleTick <= lastSparkleTickRef.current) return;
    lastSparkleTickRef.current = sparkleTick;
    if (reducedMotion) return;

    const items: PulseSparkleBurst[] = Array.from({ length: 8 }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / 8 + 0.2;
      const dist = 28 + (idx % 2) * 18;
      return {
        id: sparkleTick * 100 + idx,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist,
        color: idx % 3 === 0 ? '#FFD60A' : idx % 3 === 1 ? '#FF218C' : '#FFFFFF',
      };
    });
    setBurst(items);
    const timer = window.setTimeout(() => setBurst([]), 820);
    return () => window.clearTimeout(timer);
  }, [sparkleTick, reducedMotion]);

  const Icon = track.Icon;
  const hasCapacity = available && capacity !== null && capacity > 0 && count !== null;
  const fillPct = hasCapacity ? Math.min(Math.round((count / capacity) * 100), 100) : 0;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`group relative text-left rounded-xl border-2 bg-deep-black/90 p-5 transition-all duration-200 flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-electric-cyan focus-visible:outline-offset-2 ${
        selected ? track.borderActive : track.borderIdle
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${track.iconBg} ${track.iconColor} ${track.iconGlow}`}
          >
            <Icon className="w-5 h-5" aria-hidden={true} />
          </span>
          <div className="min-w-0">
            <div className="font-headline text-title-lg text-on-surface leading-tight">
              {track.label}
            </div>
            <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">
              {track.tagline}
            </div>
          </div>
        </div>

        <span
          className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
            selected
              ? `${track.badgeBg} border-transparent`
              : 'border-outline-variant text-transparent'
          }`}
          aria-hidden="true"
        >
          <Check className="w-3.5 h-3.5" strokeWidth={3} />
        </span>
      </div>

      {/* Count / Loading / Unavailable State */}
      <div className="relative min-h-[58px] flex flex-col justify-center">
        {loading ? (
          <div className="space-y-2" aria-label={`Loading ${track.label} count`}>
            <div className="h-9 w-24 rounded-md bg-surface-container animate-pulse" />
            <div className="h-4 w-36 rounded bg-surface-container/70 animate-pulse" />
          </div>
        ) : available && count !== null ? (
          <>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span
                className={`font-display text-4xl font-bold tabular-nums leading-none ${track.accentText}`}
              >
                {animatedCount}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                {count === 1 ? 'verified registration' : 'verified registrations'}
              </span>
            </div>
            <p className="sr-only">
              {track.label} • {count}{' '}
              {count === 1 ? 'verified registration' : 'verified registrations'}
            </p>
          </>
        ) : (
          <div className="space-y-1">
            <span className="font-label text-label-md uppercase tracking-wide text-on-surface-variant">
              Live count unavailable
            </span>
            <p className="font-body text-body-sm text-on-surface-variant/80">
              {track.tagline}
            </p>
          </div>
        )}

        {/* Subtle sparkle burst fired ONLY when a real count increases */}
        {burst.map((sp) => (
          <svg
            key={sp.id}
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="ea-pulse-sparkle w-4 h-4 left-8 top-4"
            style={
              {
                '--px': `${sp.dx}px`,
                '--py': `${sp.dy}px`,
              } as React.CSSProperties
            }
          >
            <path
              d="M12 0L14.9 9.1L24 12L14.9 14.9L12 24L9.1 14.9L0 12L9.1 9.1L12 0Z"
              fill={sp.color}
            />
          </svg>
        ))}
      </div>

      {/* Progress bar shown STRICTLY when a real participant capacity is configured */}
      {hasCapacity && capacity !== null && (
        <div className="space-y-1.5 pt-1 border-t border-outline-variant/60">
          <div className="flex items-center justify-between text-xs font-label text-on-surface-variant tabular-nums">
            <span>{fillPct}% filled</span>
            <span>
              {count} / {capacity} spots
            </span>
          </div>
          <div
            className="w-full h-2 rounded-full bg-surface-container overflow-hidden"
            role="progressbar"
            aria-valuenow={count}
            aria-valuemin={0}
            aria-valuemax={capacity}
            aria-label={`${track.label} capacity`}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${track.barFill}`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
        </div>
      )}
    </button>
  );
}

export function LiveArenaPulse({ onClaimSpot }: LiveArenaPulseProps) {
  const [selectedCategory, setSelectedCategory] = useState<ArenaCategoryId | null>(null);
  const [pulse, setPulse] = useState<ArenaPulseResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [sparkleTicks, setSparkleTicks] = useState<Record<string, number>>({});
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const prevCountsRef = useRef<ArenaPulseResponse['counts']>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  const fetchPulse = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const resp = await fetch('/api/arena/pulse', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const data = (await resp.json()) as ArenaPulseResponse;

      // Trigger subtle sparkles ONLY when an actual verified count increases
      if (data.available && data.counts && prevCountsRef.current) {
        const prev = prevCountsRef.current;
        const bumped: string[] = [];
        for (const cat of ARENA_PULSE_CATEGORIES) {
          if (data.counts[cat] > prev[cat]) {
            bumped.push(cat);
          }
        }
        if (bumped.length > 0) {
          setSparkleTicks((existing) => {
            const copy = { ...existing };
            for (const key of bumped) {
              copy[key] = (copy[key] || 0) + 1;
            }
            return copy;
          });
        }
      }

      if (data.available && data.counts) {
        prevCountsRef.current = data.counts;
      }
      setPulse(data);
    } catch {
      setPulse({
        available: false,
        source: 'none',
        reason: 'Unable to reach live registration counts right now. Please try again.',
        registrationStatus: 'open',
        updatedAt: null,
        counts: null,
        uniqueParticipants: null,
        capacities: null,
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchPulse(false);
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchPulse(false);
      }
    }, POLL_INTERVAL_MS);
    const handlePulseUpdated = () => {
      void fetchPulse(false);
    };
    window.addEventListener('earnarena:pulse-updated', handlePulseUpdated);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('earnarena:pulse-updated', handlePulseUpdated);
    };
  }, [fetchPulse]);

  const isAvailable = Boolean(pulse?.available && pulse.counts);
  const uniqueTotal = pulse?.uniqueParticipants ?? 0;

  let hookMessage = 'Pick your category and tap Register Now to enter EarnArena 2027.';
  if (loading) {
    hookMessage = 'Checking verified Arena registrations…';
  } else if (isAvailable) {
    if (uniqueTotal > 0) {
      hookMessage = `${uniqueTotal} ${uniqueTotal === 1 ? 'mind is' : 'minds are'} already in the Arena. Will yours be next?`;
    } else {
      hookMessage = 'Be the first to enter the Arena!';
    }
  }

  return (
    <section
      id="live-pulse"
      aria-labelledby="live-arena-pulse-heading"
      className="bg-deep-black py-12 lg:py-16 border-b border-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="arena-pulse-shell rounded-2xl border-2 border-electric-purple/70 shadow-[0_0_48px_rgba(145,70,255,0.16)] p-5 sm:p-8 lg:p-10 space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-deep-black/90 border border-electric-pink/70 font-label text-label-sm uppercase tracking-wider text-on-surface">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isAvailable
                        ? 'bg-electric-lime ea-live-dot'
                        : loading
                          ? 'bg-bright-yellow animate-pulse'
                          : 'bg-on-surface-variant/60'
                    }`}
                    aria-hidden="true"
                  />
                  <span>LIVE ARENA PULSE</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-bright-yellow">
                  <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isAvailable ? 'Verified Counts' : loading ? 'Checking Feed' : 'Not Connected'}</span>
                </span>
              </div>

              <h2
                id="live-arena-pulse-heading"
                className="font-display text-display-lg-mobile lg:text-display-md text-on-surface tracking-tight"
              >
                WHO&apos;S ENTERING{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-pink via-bright-yellow to-electric-purple">
                  THE ARENA?
                </span>
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Verified registrations by category. Multi-category entrants are counted once in the unique participant total, and no personal details are ever shown.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {pulse?.updatedAt && isAvailable && (
                <span className="font-body text-xs text-on-surface-variant tabular-nums">
                  Updated{' '}
                  {new Date(pulse.updatedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              )}
              <button
                type="button"
                onClick={() => void fetchPulse(true)}
                disabled={refreshing}
                aria-label="Refresh live registration counts"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-outline-variant bg-deep-black/80 text-on-surface-variant hover:text-on-surface hover:border-electric-purple transition-colors text-xs font-label uppercase cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Category Counts Grid (NO sprint tabs or sprint counters) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TRACK_CONFIGS.map((track) => (
              <PulseCategoryTile
                key={track.id}
                track={track}
                count={isAvailable && pulse?.counts ? pulse.counts[track.id] : null}
                capacity={pulse?.capacities ? pulse.capacities[track.id] : null}
                available={isAvailable}
                loading={loading}
                selected={selectedCategory === track.id}
                reducedMotion={reducedMotion}
                sparkleTick={sparkleTicks[track.id] || 0}
                onSelect={() =>
                  setSelectedCategory((prev) => (prev === track.id ? null : track.id))
                }
              />
            ))}
          </div>

          {/* Honest Unavailable Notice (never shows fake numbers) */}
          {!loading && !isAvailable && (
            <div
              role="status"
              className="rounded-xl border border-bright-yellow/40 bg-bright-yellow/5 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <p className="font-body text-body-sm text-on-surface-variant">
                <strong className="text-bright-yellow">Live counts unavailable:</strong>{' '}
                {pulse?.reason || 'Verified registration aggregates are not connected yet.'} Real participant counts will appear automatically once connected — no placeholder numbers are shown.
              </p>
              <button
                type="button"
                onClick={() => void fetchPulse(true)}
                className="self-start sm:self-auto px-3.5 py-1.5 rounded-lg border border-bright-yellow/60 text-bright-yellow font-label text-xs uppercase hover:bg-bright-yellow/10 transition-colors cursor-pointer shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {/* Dynamic Hook + Prominent Claim Your Spot CTA */}
          <div className="pt-4 border-t border-outline-variant/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles className="w-5 h-5 text-bright-yellow shrink-0" aria-hidden="true" />
              <p
                className="font-headline text-title-md sm:text-title-lg text-on-surface"
                aria-live="polite"
              >
                {hookMessage}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onClaimSpot(selectedCategory ?? undefined)}
              className="magnetic-btn ea-register-btn w-full lg:w-auto max-w-full inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-4 rounded-xl font-label text-title-md uppercase tracking-wide cursor-pointer text-center sm:whitespace-nowrap shrink-0"
            >
              <span className="relative z-10">
                Register Now{selectedCategory ? ` — ${selectedCategory}` : ''}
              </span>
              <ArrowRight className="w-5 h-5 relative z-10 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
