import React, { useEffect, useRef, useState } from 'react';

const ARENA_RGB_STOPS: Array<[number, number, number]> = [
  [255, 33, 140], // Electric Pink
  [145, 70, 255], // Electric Purple
  [0, 229, 255],  // Electric Cyan
  [198, 255, 0],  // Electric Lime
  [255, 107, 53], // Vibrant Orange
];

function interpolateArenaColor(t: number): string {
  const clamped = ((t % 1) + 1) % 1;
  const scaled = clamped * ARENA_RGB_STOPS.length;
  const idx = Math.floor(scaled) % ARENA_RGB_STOPS.length;
  const nextIdx = (idx + 1) % ARENA_RGB_STOPS.length;
  const frac = scaled - Math.floor(scaled);

  const [r1, g1, b1] = ARENA_RGB_STOPS[idx];
  const [r2, g2, b2] = ARENA_RGB_STOPS[nextIdx];

  const r = Math.round(r1 + (r2 - r1) * frac);
  const g = Math.round(g1 + (g2 - g1) * frac);
  const b = Math.round(b1 + (b2 - b1) * frac);
  return `${r}, ${g}, ${b}`;
}

const INTERACTIVE_SELECTOR =
  'button:not(:disabled), a[href], summary, [role="button"], input, select, textarea, [data-category-card]';

export function MouseColorEffect() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);

  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const targetPos = useRef({ x: -500, y: -500 });
  const currentPos = useRef({ x: -500, y: -500 });
  const interactiveRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    let rafId = 0;

    const tick = () => {
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * 0.22;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * 0.22;

      const { x, y } = currentPos.current;
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      const phase = (x / vw) * 0.65 + (y / vh) * 0.35;
      const rgb = interpolateArenaColor(phase);
      const activeInteractive = interactiveRef.current;

      if (spotlightRef.current) {
        const radius = activeInteractive ? 190 : 340;
        const alpha = activeInteractive ? 0.22 : 0.14;
        spotlightRef.current.style.background = `radial-gradient(${radius}px circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, rgba(${rgb}, ${alpha}), transparent 72%)`;
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        ringRef.current.style.borderColor = `rgb(${rgb})`;
        ringRef.current.style.boxShadow = activeInteractive
          ? `0 0 18px rgba(${rgb}, 0.55)`
          : 'none';
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const overInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
      if (overInteractive !== interactiveRef.current) {
        interactiveRef.current = overInteractive;
        setIsInteractive(overInteractive);
      }
    };

    const handleLeave = () => {
      setVisible(false);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-30 transition-opacity duration-200 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-50 rounded-full transition-[width,height,opacity,background-color,border-width] duration-150 ease-out ${
          visible ? 'opacity-100' : 'opacity-0'
        } ${
          isInteractive
            ? 'w-10 h-10 border-2 bg-white/5'
            : 'w-3.5 h-3.5 border opacity-60 bg-transparent'
        }`}
      />
    </>
  );
}
