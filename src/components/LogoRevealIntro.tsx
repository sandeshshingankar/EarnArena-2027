import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { EARNARENA_BRAND_ASSETS } from '../data/earnArenaData';

const COUNTDOWN_SECONDS = 3;
const FADE_OUT_MS = 450;

function shouldShowIntroInitially(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.pathname === '/admin' || window.location.hash === '#admin') {
    return false;
  }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  return true;
}

export function LogoRevealIntro() {
  const [mounted, setMounted] = useState<boolean>(() => shouldShowIntroInitially());
  const [fadingOut, setFadingOut] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [countdown, setCountdown] = useState<number>(COUNTDOWN_SECONDS);

  const finishedRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const dismissIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearTimers();
    setFadingOut(true);
    fadeTimerRef.current = window.setTimeout(() => {
      setMounted(false);
    }, FADE_OUT_MS);
  }, [clearTimers]);

  // Smooth countdown timer + Escape key + scroll lock (zero autoplay audio)
  useEffect(() => {
    if (!mounted) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') dismissIntro();
    };
    window.addEventListener('keydown', onKeyDown);

    const intervalId = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const failsafeId = window.setTimeout(() => {
      dismissIntro();
    }, 6200);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.clearInterval(intervalId);
      window.clearTimeout(failsafeId);
      clearTimers();
    };
  }, [mounted, dismissIntro, clearTimers]);

  useEffect(() => {
    if (countdown === 0 && mounted && !fadingOut) {
      const t = window.setTimeout(() => dismissIntro(), 750);
      return () => window.clearTimeout(t);
    }
  }, [countdown, mounted, fadingOut, dismissIntro]);

  // Muted inline playback; falls back cleanly to static official logo on failure
  useEffect(() => {
    if (!mounted || videoFailed || !videoRef.current) return;
    const videoEl = videoRef.current;
    videoEl.muted = true;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setVideoFailed(true);
      });
    }
  }, [mounted, videoFailed]);

  if (!mounted) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="EarnArena cinematic arena entry"
      data-testid="earnarena-intro-overlay"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#09090F] px-4 transition-opacity duration-500 ease-out ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 22% 18%, rgba(255,33,140,0.22), transparent 46%), radial-gradient(circle at 78% 82%, rgba(145,70,255,0.24), transparent 46%), #09090F',
      }}
    >
      {/* Top Bar: Countdown Badge + Skip Button */}
      <div className="absolute top-4 inset-x-4 sm:top-6 sm:inset-x-8 z-20 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-bright-yellow/50 bg-deep-black/80 px-3.5 py-1.5 font-label text-xs uppercase tracking-wider text-bright-yellow tabular-nums">
          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{countdown > 0 ? `Arena Opens in ${countdown}` : 'Arena Live'}</span>
        </div>

        <button
          type="button"
          onClick={dismissIntro}
          data-testid="earnarena-intro-skip"
          aria-label="Skip intro animation and open EarnArena website"
          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-electric-cyan/70 bg-surface-container-lowest/95 px-4 py-2 font-label text-xs font-semibold uppercase tracking-wider text-on-surface hover:border-electric-pink hover:text-electric-pink focus:outline-none focus:ring-2 focus:ring-electric-cyan cursor-pointer transition-colors shadow-[0_0_20px_rgba(0,229,255,0.2)] whitespace-nowrap shrink-0"
        >
          <span>Skip Intro</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* Center Official Logo Reveal Stage */}
      <div className="flex flex-col items-center justify-center gap-7 w-full max-w-2xl">
        <div className="w-full rounded-2xl bg-white/95 p-4 sm:p-6 shadow-[0_0_60px_rgba(255,33,140,0.28)] border border-white/40 flex items-center justify-center overflow-hidden">
          {!videoFailed ? (
            <video
              ref={videoRef}
              src={EARNARENA_BRAND_ASSETS.revealVideoUrl}
              poster={EARNARENA_BRAND_ASSETS.fullLogoUrl}
              autoPlay
              muted
              playsInline
              preload="auto"
              onEnded={dismissIntro}
              onError={() => setVideoFailed(true)}
              data-testid="earnarena-intro-video"
              className="w-full h-auto max-h-[42vh] object-contain pointer-events-none select-none"
            />
          ) : (
            <img
              src={EARNARENA_BRAND_ASSETS.fullLogoUrl}
              alt="EarnArena — Side Income Marathon"
              width={2170}
              height={725}
              data-testid="earnarena-intro-fallback-logo"
              className="w-full max-w-md h-auto max-h-[38vh] object-contain select-none"
            />
          )}
        </div>

        <div className="text-center space-y-2">
          <p className="font-label text-xs sm:text-sm uppercase tracking-[0.2em] text-electric-cyan">
            Coding • Marketing • Sales
          </p>
          <p className="font-body text-sm text-on-surface-variant">
            Two Sprints • Opportunity to earn ₹10,000+
          </p>
        </div>

        <button
          type="button"
          onClick={dismissIntro}
          data-testid="earnarena-enter-btn"
          className="magnetic-btn inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-electric-pink via-electric-purple to-electric-cyan px-8 py-4 font-display text-base sm:text-lg font-bold uppercase tracking-wider text-white shadow-[0_0_32px_rgba(255,33,140,0.45)] hover:opacity-95 cursor-pointer"
        >
          <span>Enter the Arena</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
