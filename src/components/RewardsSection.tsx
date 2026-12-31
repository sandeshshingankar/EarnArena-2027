import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Eye, RotateCcw, Sparkles } from 'lucide-react';
import {
  EARNARENA_BENEFITS,
  VAULT_REWARDS,
  type VaultReward,
} from '../data/earnArenaData';
import { ResilientImage } from './ResilientImage';

interface RewardsSectionProps {
  onOpenArena: () => void;
}

const SCRATCH_RADIUS = 26;
const AUTO_REVEAL_RATIO = 0.4;

function paintFoilSurface(canvas: HTMLCanvasElement, reward: VaultReward) {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(Math.round(rect.width), 200);
  const height = Math.max(Math.round(rect.height), 280);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, width, height);

  // Extract gradient stops from the reward palette (safe, vivid holographic foil)
  const palette: Record<string, [string, string, string]> = {
    'vault-movie': ['#093448', '#2C1B5B', '#00B8D4'],
    'vault-dj': ['#4A0B2B', '#2E1154', '#FF218C'],
    'vault-wetnjoy': ['#1E3A09', '#0B3F4D', '#7CB518'],
    'vault-goa': ['#4A1D0D', '#541236', '#FF6B35'],
    'vault-manali': ['#3E2F06', '#2B174D', '#F59E0B'],
  };
  const [c1, c2, c3] = palette[reward.id] ?? ['#1B142E', '#2C1D59', '#9146FF'];

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, c1);
  grad.addColorStop(0.5, c2);
  grad.addColorStop(1, c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle holographic diagonal sheen lines
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 10;
  for (let x = -height; x < width + height; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + height * 0.7, height);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle star dots
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  const dots = [
    [0.18, 0.2],
    [0.82, 0.16],
    [0.24, 0.78],
    [0.78, 0.72],
    [0.5, 0.14],
    [0.88, 0.45],
  ];
  dots.forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(width * dx, height * dy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  const scale = Math.min(width / 240, 1.05);

  // Top label
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.font = `700 ${Math.max(10, Math.round(11 * scale))}px "Space Grotesk", sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(reward.slotLabel, 16, 26);

  // Center scratch prompt badge
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.5;
  const cx = width / 2;
  const cy = height / 2 - 12;
  const radius = Math.round(38 * scale);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#FFD60A';
  ctx.font = `700 ${Math.round(22 * scale)}px "Space Grotesk", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('✦', cx, cy + 8);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${Math.max(12, Math.round(14 * scale))}px "Space Grotesk", sans-serif`;
  ctx.fillText('SCRATCH TO REVEAL', cx, cy + radius + 24);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.font = `500 ${Math.max(10, Math.round(11 * scale))}px "Inter", sans-serif`;
  ctx.fillText('Drag foil or tap below', cx, cy + radius + 42);
}

function measureClearedRatio(canvas: HTMLCanvasElement): number {
  const ctx = canvas.getContext('2d');
  if (!ctx || canvas.width === 0 || canvas.height === 0) return 0;
  try {
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let cleared = 0;
    let total = 0;
    // Sample every 16th pixel for fast, low-overhead detection
    for (let i = 3; i < data.length; i += 64) {
      total += 1;
      if (data[i] < 128) cleared += 1;
    }
    return total > 0 ? cleared / total : 0;
  } catch {
    return 0;
  }
}

function ScratchRewardCard({
  reward,
  isRevealed,
  resetSignal,
  onReveal,
}: {
  reward: VaultReward;
  isRevealed: boolean;
  resetSignal: number;
  onReveal: (id: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const strokeCountRef = useRef(0);

  // Paint (or repaint on reset/resize) the metallic scratch-off foil
  useEffect(() => {
    if (isRevealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    paintFoilSurface(canvas, reward);
    strokeCountRef.current = 0;

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (strokeCountRef.current === 0) {
        paintFoilSurface(canvas, reward);
      }
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [isRevealed, resetSignal, reward]);

  const scratchAt = useCallback(
    (clientX: number, clientY: number) => {
      if (isRevealed) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.lineWidth = SCRATCH_RADIUS * 2;

      if (lastPointRef.current) {
        ctx.beginPath();
        ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, SCRATCH_RADIUS, 0, Math.PI * 2);
        ctx.fill();
      }
      lastPointRef.current = { x, y };
      strokeCountRef.current += 1;

      if (strokeCountRef.current % 6 === 0) {
        const ratio = measureClearedRatio(canvas);
        if (ratio >= AUTO_REVEAL_RATIO) {
          onReveal(reward.id);
        }
      }
    },
    [isRevealed, onReveal, reward.id],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isRevealed) return;
    scratchingRef.current = true;
    lastPointRef.current = null;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!scratchingRef.current || isRevealed) return;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerEnd = () => {
    if (!scratchingRef.current) return;
    scratchingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (canvas && measureClearedRatio(canvas) >= AUTO_REVEAL_RATIO) {
      onReveal(reward.id);
    }
  };

  return (
    <article
      className={`group rounded-2xl border-2 ${reward.borderClass} bg-deep-black overflow-hidden flex flex-col h-full relative transition-transform duration-300 hover:-translate-y-1`}
      style={{ boxShadow: `0 0 28px ${reward.glowRgba}` }}
    >
      {/* Revealed photograph & reward details underneath the foil */}
      <div className="relative flex-1 flex flex-col min-h-[296px]">
        <div className="relative aspect-[4/3] w-full overflow-hidden shrink-0 bg-surface-container">
          <ResilientImage
            src={reward.imageUrl}
            fallbackSrc={reward.fallbackImageUrl}
            alt={reward.imageAlt}
            fallbackTitle={reward.badgeText}
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-deep-black/75 via-deep-black/10 to-transparent pointer-events-none" />
          <span
            className={`absolute top-2.5 left-2.5 max-w-[calc(100%-1.25rem)] truncate px-2.5 py-1 rounded-md font-label text-[10px] sm:text-[11px] uppercase leading-none shadow-sm ${reward.badgeClass}`}
          >
            {reward.badgeText}
          </span>
        </div>

        <div className="p-3.5 sm:p-4 flex-1 flex flex-col gap-1.5 bg-deep-black">
          <h3 className="font-headline text-base sm:text-title-lg text-on-surface leading-snug break-words">
            {reward.title}
          </h3>
          <p className={`font-label text-[10px] sm:text-[11px] uppercase leading-snug ${reward.accentTextClass}`}>
            {reward.tagline}
          </p>
          <p className="font-body text-xs text-on-surface-variant leading-relaxed mt-0.5">
            {reward.description}
          </p>
        </div>

        {/* Interactive HTML5 Canvas Scratch Foil */}
        <canvas
          ref={canvasRef}
          aria-hidden={isRevealed}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          className={`ea-scratch-canvas absolute inset-0 w-full h-full z-10 ${
            isRevealed ? 'is-cleared' : ''
          }`}
        />
      </div>

      {/* Single clean status / reveal bar (zero duplicate titles or badges) */}
      <div className="mt-auto px-3.5 py-2.5 bg-surface-container-lowest border-t border-outline-variant/80 flex items-center justify-between gap-2 shrink-0">
        <span className="font-label text-[10px] sm:text-[11px] uppercase tracking-wider text-on-surface-variant whitespace-nowrap">
          {reward.slotLabel}
        </span>
        {!isRevealed ? (
          <button
            type="button"
            onClick={() => onReveal(reward.id)}
            aria-label={`Reveal ${reward.badgeText} reward card`}
            className={`font-label text-[11px] uppercase cursor-pointer hover:underline whitespace-nowrap ${reward.accentTextClass}`}
          >
            Tap to Reveal
          </button>
        ) : (
          <span className={`font-label text-[10px] sm:text-[11px] uppercase whitespace-nowrap ${reward.accentTextClass}`}>
            Unlocked
          </span>
        )}
      </div>
    </article>
  );
}

export function RewardsSection({ onOpenArena }: RewardsSectionProps) {
  // Show Manali Trip & Goa Trip revealed immediately so visitors see the real photos right away,
  // while keeping the remaining 3 cards ready to scratch!
  const [revealedIds, setRevealedIds] = useState<Set<string>>(
    () => new Set(['vault-goa', 'vault-manali']),
  );
  const [resetSignal, setResetSignal] = useState(0);

  const handleReveal = useCallback((id: string) => {
    setRevealedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const handleRevealAll = () => {
    setRevealedIds(new Set(VAULT_REWARDS.map((r) => r.id)));
  };

  const handleResetCards = () => {
    setRevealedIds(new Set());
    setResetSignal((n) => n + 1);
  };

  return (
    <section
      id="rewards"
      className="bg-deep-black py-16 lg:py-24 border-b border-outline-variant relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-lowest border border-bright-yellow/60 font-label text-label-sm uppercase text-bright-yellow">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Scratch-to-Reveal Rewards
            </span>
            <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface">
              SCRATCH &amp;{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-bright-yellow via-electric-pink to-electric-cyan">
                DISCOVER REWARDS.
              </span>
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant">
              Scratch the digital foil cards or tap to reveal the five rewards:{' '}
              <strong className="text-on-surface">
                MOVIE TICKETS OR DJ PARTY OR WET&apos;NJOY PASSES OR GOA TRIP OR MANALI TRIP.
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleRevealAll}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-bright-yellow text-on-bright-yellow font-label text-xs uppercase hover:opacity-95 cursor-pointer"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              Reveal All ({revealedIds.size}/{VAULT_REWARDS.length})
            </button>
            <button
              type="button"
              onClick={handleResetCards}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:border-electric-purple font-label text-xs uppercase cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset Cards
            </button>
          </div>
        </div>

        {/* Exact Reward Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-bright-yellow/45 bg-surface-container-lowest p-4 flex items-center gap-4">
            <span className="font-display text-4xl font-bold text-bright-yellow tabular-nums shrink-0">
              60
            </span>
            <p className="font-body text-xs sm:text-sm text-on-surface-variant">
              <strong className="text-on-surface">Participants receive rewards</strong> across the two sprints (each sprint offers a reward from this lineup).
            </p>
          </div>
          <div className="rounded-xl border border-electric-pink/45 bg-surface-container-lowest p-4 flex items-center gap-4">
            <span className="font-display text-4xl font-bold text-electric-pink tabular-nums shrink-0">
              50
            </span>
            <p className="font-body text-xs sm:text-sm text-on-surface-variant">
              <strong className="text-on-surface">Eligible performers</strong> will receive interview-call opportunities.
            </p>
          </div>
          <div className="rounded-xl border border-electric-cyan/45 bg-surface-container-lowest p-4 flex items-center gap-4">
            <span className="font-display text-4xl font-bold text-electric-cyan tabular-nums shrink-0">
              05
            </span>
            <p className="font-body text-xs sm:text-sm text-on-surface-variant">
              <strong className="text-on-surface">Exciting reward options</strong> — Movie Tickets, DJ Party, Wet&apos;nJoy Passes, Goa Trip, or Manali Trip.
            </p>
          </div>
        </div>

        {/* 5 Interactive Scratch-to-Reveal Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 items-stretch">
          {VAULT_REWARDS.map((reward) => (
            <ScratchRewardCard
              key={reward.id}
              reward={reward}
              isRevealed={revealedIds.has(reward.id)}
              resetSignal={resetSignal}
              onReveal={handleReveal}
            />
          ))}
        </div>

        {/* Benefits Grid */}
        <div className="pt-8 border-t border-outline-variant space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-label text-label-sm uppercase text-electric-lime">
                Benefits
              </span>
              <h3 className="font-headline text-headline-lg text-on-surface mt-1">
                WHAT YOU GAIN IN EARNARENA
              </h3>
            </div>
            <button
              type="button"
              onClick={onOpenArena}
              className="magnetic-btn ea-register-btn self-start md:self-auto inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-label text-label-lg uppercase cursor-pointer whitespace-nowrap"
            >
              <span className="relative z-10">Register Now</span>
              <ArrowRight className="w-4 h-4 relative z-10" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {EARNARENA_BENEFITS.map((b) => (
              <article
                key={b.id}
                className={`interactive-card rounded-xl border ${b.borderClass} bg-surface-container-lowest p-5 space-y-2`}
              >
                <span className={`font-label text-[11px] uppercase tracking-wider ${b.accentClass}`}>
                  {b.label}
                </span>
                <h4 className="font-headline text-title-lg text-on-surface">{b.title}</h4>
                <p className="font-body text-body-sm text-on-surface-variant leading-relaxed">
                  {b.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
