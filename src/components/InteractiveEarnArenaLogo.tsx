import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Pointer, Volume2, VolumeX } from 'lucide-react';
import { EARNARENA_BRAND_ASSETS } from '../data/earnArenaData';
import {
  LETTER_NOTE_NAMES,
  LogoStarId,
  playArenaVictoryFanfare,
  playLetterNote,
  playStarSparkle,
} from '../utils/logoAudio';

const VIEW_W = 2170;
const VIEW_H = 725;
const MUTE_STORAGE_KEY = 'earnarena_logo_muted';
const CELEBRATION_TAP_TARGET = 5;

interface LetterRegion {
  id: string;
  char: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

// Pixel-verified non-overlapping bounding boxes inside the 2170x725 transparent logo PNG
const LETTERS: readonly LetterRegion[] = [
  { id: 'E-0', char: 'E', x: 623, y: 220, width: 132, height: 196 },
  { id: 'a-1', char: 'a', x: 756, y: 269, width: 149, height: 147 },
  { id: 'r-2', char: 'r', x: 906, y: 269, width: 98, height: 147 },
  { id: 'n-3', char: 'n', x: 1008, y: 269, width: 137, height: 147 },
  { id: 'A-4', char: 'A', x: 1149, y: 220, width: 173, height: 196 },
  { id: 'r-5', char: 'r', x: 1326, y: 269, width: 87.5, height: 147 },
  { id: 'e-6', char: 'e', x: 1413.5, y: 269, width: 142.5, height: 147 },
  { id: 'n-7', char: 'n', x: 1560, y: 269, width: 138, height: 147 },
  { id: 'a-8', char: 'a', x: 1706, y: 269, width: 160, height: 147 },
];

interface StarRegion {
  id: LogoStarId;
  label: string;
  points: ReadonlyArray<readonly [number, number]>;
  bbox: { x: number; y: number; width: number; height: number };
}

// Pixel-verified 8-point concave star polygons (0 overlap, 100% of yellow pixels captured)
const STARS: readonly StarRegion[] = [
  {
    id: 'topLeft',
    label: 'Top-left golden star',
    points: [
      [238, 224],
      [256, 260],
      [294, 278],
      [256, 296],
      [238, 334],
      [220, 296],
      [184, 278],
      [220, 260],
    ],
    bbox: { x: 184, y: 224, width: 110, height: 110 },
  },
  {
    id: 'main',
    label: 'Main golden star',
    points: [
      [319, 230],
      [356, 318],
      [454, 365],
      [356, 412],
      [319, 500],
      [282, 412],
      [184, 365],
      [282, 318],
    ],
    bbox: { x: 184, y: 230, width: 270, height: 270 },
  },
  {
    id: 'bottomRight',
    label: 'Bottom-right golden star',
    points: [
      [408, 390],
      [430, 424],
      [468, 450],
      [430, 476],
      [408, 510],
      [386, 476],
      [348, 450],
      [386, 424],
    ],
    bbox: { x: 348, y: 390, width: 120, height: 120 },
  },
];

interface SparkleParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
}

interface ConfettiParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  rot: number;
  sizeW: number;
  sizeH: number;
  color: string;
  durationMs: number;
  isStar: boolean;
}

interface VictoryBurst {
  id: number;
  x: number;
  y: number;
}

const CONFETTI_COLORS = [
  '#FFD60A',
  '#FBBF24',
  '#FF218C',
  '#9146FF',
  '#FEF08A',
  '#FFFFFF',
];

function toSvgPoints(points: ReadonlyArray<readonly [number, number]>): string {
  return points.map(([x, y]) => `${x},${y}`).join(' ');
}

function toCssPolygon(
  points: ReadonlyArray<readonly [number, number]>,
  bbox: { x: number; y: number; width: number; height: number }
): string {
  const coords = points
    .map(([px, py]) => {
      const rx = ((px - bbox.x) / bbox.width) * 100;
      const ry = ((py - bbox.y) / bbox.height) * 100;
      return `${rx.toFixed(2)}% ${ry.toFixed(2)}%`;
    })
    .join(', ');
  return `polygon(${coords})`;
}

export function InteractiveEarnArenaLogo() {
  const uid = useId().replace(/:/g, '');
  const [muted, setMuted] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Independent per-element replay counters ensure ONLY the tapped element animates
  const [letterTicks, setLetterTicks] = useState<Record<string, number>>({});
  const [starTicks, setStarTicks] = useState<Record<LogoStarId, number>>({
    topLeft: 0,
    main: 0,
    bottomRight: 0,
  });
  const [mainVictoryTick, setMainVictoryTick] = useState<number>(0);
  const [lastMainWasVictory, setLastMainWasVictory] = useState<boolean>(false);
  const [sparkles, setSparkles] = useState<SparkleParticle[]>([]);
  const [confetti, setConfetti] = useState<ConfettiParticle[]>([]);
  const [victoryBursts, setVictoryBursts] = useState<VictoryBurst[]>([]);
  const [announcement, setAnnouncement] = useState<string>('');
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [neonColor, setNeonColor] = useState<string | null>(null);

  const mainStarStreakRef = useRef<number>(0);
  const particleIdRef = useRef<number>(1);
  const cleanupTimersRef = useRef<number[]>([]);
  const starButtonRefs = useRef<Record<LogoStarId, HTMLButtonElement | null>>({
    topLeft: null,
    main: null,
    bottomRight: null,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    const timers = cleanupTimersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.length = 0;
    };
  }, []);

  const scheduleCleanup = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      cleanupTimersRef.current = cleanupTimersRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    cleanupTimersRef.current.push(id);
  }, []);

  const toggleMute = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setMuted((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(MUTE_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors (private browsing, etc.)
      }
      setAnnouncement(next ? 'Logo sound muted' : 'Logo sound enabled');
      return next;
    });
  }, []);

  const spawnStarSparkles = useCallback(
    (starId: LogoStarId, count: number, radiusMax: number) => {
      if (reducedMotion) return;
      const el = starButtonRefs.current[starId];
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const created: SparkleParticle[] = Array.from({ length: count }, (_, idx) => {
        const angle = (Math.PI * 2 * idx) / count + (Math.random() - 0.5) * 0.45;
        const dist = radiusMax * (0.55 + Math.random() * 0.6);
        return {
          id: particleIdRef.current++,
          x: cx,
          y: cy,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist,
          size: 9 + Math.random() * 8,
          color: idx % 3 === 0 ? '#FEF08A' : idx % 3 === 1 ? '#FFD60A' : '#FFFFFF',
        };
      });

      const createdIds = new Set(created.map((p) => p.id));
      setSparkles((prev) => [...prev, ...created]);
      scheduleCleanup(() => {
        setSparkles((prev) => prev.filter((p) => !createdIds.has(p.id)));
      }, 820);
    },
    [reducedMotion, scheduleCleanup]
  );

  const triggerCelebrationBurst = useCallback(
    (starId: LogoStarId) => {
      if (reducedMotion) return;
      const el = starButtonRefs.current[starId];
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const burst: VictoryBurst = { id: particleIdRef.current++, x: cx, y: cy };
      setVictoryBursts((prev) => [...prev, burst]);
      scheduleCleanup(() => {
        setVictoryBursts((prev) => prev.filter((b) => b.id !== burst.id));
      }, 1250);

      const created: ConfettiParticle[] = Array.from({ length: 48 }, (_, idx) => {
        const angle = -Math.PI * 0.12 + Math.random() * Math.PI * 1.28 - Math.PI * 0.08;
        const dist = 75 + Math.random() * 230;
        const isStar = idx % 3 === 0;
        return {
          id: particleIdRef.current++,
          x: cx,
          y: cy,
          dx: Math.cos(angle) * dist * (idx % 2 === 0 ? 1 : -1) * 0.98,
          dy: -48 + Math.sin(angle) * dist * 0.58 - Math.random() * 68,
          rot: (Math.random() - 0.5) * 680,
          sizeW: isStar ? 14 : 7 + Math.random() * 5,
          sizeH: isStar ? 14 : 10 + Math.random() * 7,
          color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
          durationMs: 1250 + Math.random() * 650,
          isStar,
        };
      });

      const createdIds = new Set(created.map((p) => p.id));
      setConfetti((prev) => [...prev, ...created]);
      scheduleCleanup(() => {
        setConfetti((prev) => prev.filter((p) => !createdIds.has(p.id)));
      }, 2050);
    },
    [reducedMotion, scheduleCleanup]
  );

  const handleLetterPress = useCallback(
    (letter: LetterRegion, index: number, e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      mainStarStreakRef.current = 0;
      playLetterNote(index, muted);
      setLetterTicks((prev) => ({ ...prev, [letter.id]: (prev[letter.id] || 0) + 1 }));
      const palette = [
        'rgba(0, 229, 255, 0.42)',
        'rgba(145, 70, 255, 0.44)',
        'rgba(255, 33, 140, 0.44)',
        'rgba(198, 255, 0, 0.36)',
        'rgba(255, 214, 10, 0.44)',
      ];
      setNeonColor(palette[index % palette.length]);
      scheduleCleanup(() => setNeonColor(null), 520);
      setAnnouncement(`Played note ${LETTER_NOTE_NAMES[index]} on letter ${letter.char}`);
    },
    [muted, scheduleCleanup]
  );

  const handleStarPress = useCallback(
    (star: StarRegion, e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();

      if (star.id === 'main') {
        const nextStreak = mainStarStreakRef.current + 1;
        if (nextStreak >= CELEBRATION_TAP_TARGET) {
          mainStarStreakRef.current = 0;
          setLastMainWasVictory(true);
          setMainVictoryTick((t) => t + 1);
          setStarTicks((prev) => ({ ...prev, main: prev.main + 1 }));
          playArenaVictoryFanfare(muted);
          spawnStarSparkles('main', 18, 92);
          triggerCelebrationBurst('main');
          setNeonColor('rgba(255, 214, 10, 0.62)');
          scheduleCleanup(() => setNeonColor(null), 1100);
          setAnnouncement('Arena victory fanfare unlocked!');
        } else {
          mainStarStreakRef.current = nextStreak;
          setLastMainWasVictory(false);
          setStarTicks((prev) => ({ ...prev, main: prev.main + 1 }));
          playStarSparkle('main', muted, nextStreak);
          spawnStarSparkles('main', 8 + nextStreak * 2, 44 + nextStreak * 7);
          setNeonColor('rgba(255, 214, 10, 0.45)');
          scheduleCleanup(() => setNeonColor(null), 560);
          setAnnouncement(`Main golden star tap ${nextStreak} of ${CELEBRATION_TAP_TARGET}`);
        }
      } else {
        mainStarStreakRef.current = 0;
        setStarTicks((prev) => ({ ...prev, [star.id]: (prev[star.id] || 0) + 1 }));
        playStarSparkle(star.id, muted, 1);
        spawnStarSparkles(star.id, 7, 34);
        setNeonColor('rgba(255, 214, 10, 0.4)');
        scheduleCleanup(() => setNeonColor(null), 500);
      }
    },
    [muted, spawnStarSparkles, triggerCelebrationBurst, scheduleCleanup]
  );

  const maskId = `${uid}-static-mask`;

  return (
    <div className="flex flex-col items-start min-w-0 max-w-[calc(100%-3.5rem)] sm:max-w-none py-0.5">
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 max-w-full">
        <div
          role="group"
          aria-label="Interactive EarnArena logo — tap letters for piano notes and stars for arena victory sparkles"
          className="ea-logo-stage ea-logo-neon-halo relative h-[48px] min-[380px]:h-[56px] sm:h-[66px] md:h-[70px] lg:h-[64px] xl:h-[74px] aspect-[2170/725] max-w-full min-w-0 select-none rounded-xl"
          style={
            neonColor && !reducedMotion
              ? {
                  background: `radial-gradient(ellipse 72% 84% at 50% 48%, ${neonColor} 0%, rgba(255,255,255,0.16) 44%, rgba(255,255,255,0) 78%)`,
                  filter: `drop-shadow(0 0 18px ${neonColor})`,
                }
              : undefined
          }
        >
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="ea-logo-contrast w-full h-full block overflow-visible"
            role="img"
            aria-label="EarnArena — Side Income Marathon"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <mask id={maskId}>
                <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="white" />
                {LETTERS.map((l) => (
                  <rect
                    key={`mask-${l.id}`}
                    x={l.x}
                    y={l.y}
                    width={l.width}
                    height={l.height}
                    fill="black"
                  />
                ))}
                {STARS.map((s) => (
                  <polygon
                    key={`mask-${s.id}`}
                    points={toSvgPoints(s.points)}
                    fill="black"
                  />
                ))}
              </mask>

              {LETTERS.map((l) => (
                <clipPath key={`clip-${l.id}`} id={`${uid}-clip-${l.id}`}>
                  <rect x={l.x} y={l.y} width={l.width} height={l.height} />
                </clipPath>
              ))}

              {STARS.map((s) => (
                <clipPath key={`clip-${s.id}`} id={`${uid}-clip-${s.id}`}>
                  <polygon points={toSvgPoints(s.points)} />
                </clipPath>
              ))}
            </defs>

            {/* Static octagon border + "SIDE INCOME MARATHON" tagline (zero duplication) */}
            <image
              href={EARNARENA_BRAND_ASSETS.fullLogoUrl}
              x="0"
              y="0"
              width={VIEW_W}
              height={VIEW_H}
              mask={`url(#${maskId})`}
            />

            {/* 9 individually animated letter slices */}
            {LETTERS.map((l) => {
              const tick = letterTicks[l.id] || 0;
              const originX = l.x + l.width / 2;
              const originY = l.y + l.height;
              return (
                <g
                  key={tick > 0 ? `${l.id}-${tick}` : `${l.id}-idle`}
                  className={tick > 0 ? 'ea-letter-anim' : undefined}
                  style={{ transformOrigin: `${originX}px ${originY}px` }}
                >
                  <image
                    href={EARNARENA_BRAND_ASSETS.fullLogoUrl}
                    x="0"
                    y="0"
                    width={VIEW_W}
                    height={VIEW_H}
                    clipPath={`url(#${uid}-clip-${l.id})`}
                  />
                </g>
              );
            })}

            {/* 3 individually animated golden star slices */}
            {STARS.map((s) => {
              const tick = starTicks[s.id] || 0;
              const originX = s.bbox.x + s.bbox.width / 2;
              const originY = s.bbox.y + s.bbox.height / 2;
              const animClass =
                tick === 0
                  ? undefined
                  : s.id === 'main' && lastMainWasVictory
                    ? 'ea-star-victory-anim'
                    : 'ea-star-anim';
              return (
                <g
                  key={tick > 0 ? `${s.id}-${tick}-${s.id === 'main' ? mainVictoryTick : 0}` : `${s.id}-idle`}
                  className={animClass}
                  style={{ transformOrigin: `${originX}px ${originY}px` }}
                >
                  <image
                    href={EARNARENA_BRAND_ASSETS.fullLogoUrl}
                    x="0"
                    y="0"
                    width={VIEW_W}
                    height={VIEW_H}
                    clipPath={`url(#${uid}-clip-${s.id})`}
                  />
                </g>
              );
            })}
          </svg>

          {/* Accessible transparent hit areas aligned directly to the 9 letters */}
          {LETTERS.map((l, idx) => (
            <button
              key={`btn-${l.id}`}
              type="button"
              onClick={(e) => handleLetterPress(l, idx, e)}
              aria-label={`Play piano note ${LETTER_NOTE_NAMES[idx]} on letter ${l.char}`}
              className="absolute bg-transparent border-0 p-0 m-0 rounded-[3px] touch-manipulation cursor-pointer [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-electric-cyan focus-visible:outline-offset-1"
              style={{
                left: `${(l.x / VIEW_W) * 100}%`,
                top: `${((l.y - 10) / VIEW_H) * 100}%`,
                width: `${(l.width / VIEW_W) * 100}%`,
                height: `${((l.height + 20) / VIEW_H) * 100}%`,
              }}
            />
          ))}

          {/* Accessible transparent hit areas shaped cleanly to the 3 golden stars */}
          {STARS.map((s) => (
            <button
              key={`btn-${s.id}`}
              ref={(el) => {
                starButtonRefs.current[s.id] = el;
              }}
              type="button"
              onClick={(e) => handleStarPress(s, e)}
              aria-label={
                s.id === 'main'
                  ? `${s.label} — tap for arena hit, tap 5 times in a row for victory fanfare`
                  : `${s.label} — tap for arena sparkle sound`
              }
              className="absolute bg-transparent border-0 p-0 m-0 touch-manipulation cursor-pointer [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-bright-yellow focus-visible:outline-offset-1"
              style={{
                left: `${(s.bbox.x / VIEW_W) * 100}%`,
                top: `${(s.bbox.y / VIEW_H) * 100}%`,
                width: `${(s.bbox.width / VIEW_W) * 100}%`,
                height: `${(s.bbox.height / VIEW_H) * 100}%`,
                clipPath: toCssPolygon(s.points, s.bbox),
                WebkitClipPath: toCssPolygon(s.points, s.bbox),
              }}
            />
          ))}
        </div>

        {/* Compact accessible mute control beside the logo */}
        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={muted}
          aria-label={muted ? 'Unmute logo sounds' : 'Mute logo sounds'}
          title={muted ? 'Unmute logo sounds' : 'Mute logo sounds'}
          className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg border border-outline-variant bg-surface-container-lowest/90 text-on-surface-variant hover:text-on-surface hover:border-bright-yellow/70 transition-colors duration-150 touch-manipulation shrink-0 cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Clear, compact interactive hint with subtle animated pointer */}
      <div
        className="flex items-center gap-1 pl-1 -mt-0.5 text-[11px] sm:text-xs font-medium tracking-wide text-on-surface-variant select-none leading-none"
        aria-hidden="true"
      >
        <Pointer className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-bright-yellow ea-pointer-anim shrink-0" />
        <span className="whitespace-nowrap">Tap the logo to play! 🎵</span>
      </div>

      {/* Screen reader announcements */}
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>

      {/* Strong golden glow + expanding shockwave ring for 5-tap arena victory */}
      {victoryBursts.map((b) => (
        <React.Fragment key={b.id}>
          <span
            aria-hidden="true"
            className="ea-victory-glow"
            style={{ left: `${b.x}px`, top: `${b.y}px` }}
          />
          <span
            aria-hidden="true"
            className="ea-victory-ring"
            style={{ left: `${b.x}px`, top: `${b.y}px` }}
          />
        </React.Fragment>
      ))}

      {/* Golden sparkle particles on every star tap */}
      {sparkles.map((p) => (
        <svg
          key={p.id}
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="ea-sparkle-particle"
          style={
            {
              left: `${p.x}px`,
              top: `${p.y}px`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              '--sx': `${p.dx}px`,
              '--sy': `${p.dy}px`,
            } as React.CSSProperties
          }
        >
          <path
            d="M12 0L14.9 9.1L24 12L14.9 14.9L12 24L9.1 14.9L0 12L9.1 9.1L12 0Z"
            fill={p.color}
          />
        </svg>
      ))}

      {/* Celebratory golden sparkles & confetti burst (5 consecutive taps on main star) */}
      {confetti.map((c) => (
        <span
          key={c.id}
          aria-hidden="true"
          className="ea-confetti-particle"
          style={
            {
              left: `${c.x}px`,
              top: `${c.y}px`,
              width: `${c.sizeW}px`,
              height: `${c.sizeH}px`,
              '--cx': `${c.dx}px`,
              '--cy': `${c.dy}px`,
              '--rot': `${c.rot}deg`,
              '--dur': `${c.durationMs}ms`,
            } as React.CSSProperties
          }
        >
          {c.isStar ? (
            <svg viewBox="0 0 24 24" className="w-full h-full block">
              <path
                d="M12 0L14.9 9.1L24 12L14.9 14.9L12 24L9.1 14.9L0 12L9.1 9.1L12 0Z"
                fill={c.color}
              />
            </svg>
          ) : (
            <span
              className="block w-full h-full rounded-[2px]"
              style={{ backgroundColor: c.color }}
            />
          )}
        </span>
      ))}
    </div>
  );
}
