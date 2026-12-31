import React, { useState } from 'react';
import { ArrowRight, Code2, Compass, Megaphone, RotateCcw, Sparkles, TrendingUp } from 'lucide-react';
import type { ArenaCategoryId } from '../data/earnArenaData';

interface FindYourArenaQuizProps {
  onOpenArena: (preset: ArenaCategoryId) => void;
}

interface QuizQuestion {
  prompt: string;
  options: Array<{
    label: string;
    detail: string;
    scores: Partial<Record<ArenaCategoryId, number>>;
  }>;
}

const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    prompt: 'If you had 1 free weekend to ship something real, what excites you most?',
    options: [
      {
        label: 'Build a working app or AI tool',
        detail: 'Turning ideas into clean interactive software',
        scores: { Coding: 2 },
      },
      {
        label: 'Create a viral reel & brand campaign',
        detail: 'Storytelling, visuals, hooks, and content growth',
        scores: { Marketing: 2 },
      },
      {
        label: 'Pitch businesses & close a client deal',
        detail: 'Conversations, discovery calls, and real deals',
        scores: { Sales: 2 },
      },
    ],
  },
  {
    prompt: 'Which win feels best to share on your portfolio?',
    options: [
      {
        label: 'Live product link people can use',
        detail: 'Code shipped and working smoothly',
        scores: { Coding: 1 },
      },
      {
        label: 'High-impact campaign & growth deck',
        detail: 'Creative assets that grabbed attention',
        scores: { Marketing: 1 },
      },
      {
        label: 'Closed partnership or client brief',
        detail: 'Turning outreach into real outcomes',
        scores: { Sales: 1 },
      },
    ],
  },
];

const TRACK_META: Record<
  ArenaCategoryId,
  {
    Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
    reason: string;
    accentText: string;
    borderClass: string;
    badgeBg: string;
  }
> = {
  Coding: {
    Icon: Code2,
    reason: 'You enjoy turning logic into real web apps, AI workflows, and working software.',
    accentText: 'text-electric-cyan',
    borderClass: 'border-electric-cyan',
    badgeBg: 'bg-electric-cyan text-on-electric-cyan',
  },
  Marketing: {
    Icon: Megaphone,
    reason: 'You enjoy creative storytelling, short-form reels, brand strategy, and copywriting.',
    accentText: 'text-electric-pink',
    borderClass: 'border-electric-pink',
    badgeBg: 'bg-electric-pink text-on-electric-pink',
  },
  Sales: {
    Icon: TrendingUp,
    reason: 'You enjoy outreach, confident communication, pitching, and winning client briefs.',
    accentText: 'text-electric-lime',
    borderClass: 'border-electric-lime',
    badgeBg: 'bg-electric-lime text-on-electric-lime',
  },
};

export function FindYourArenaQuiz({ onOpenArena }: FindYourArenaQuizProps) {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<ArenaCategoryId, number>>({
    Coding: 0,
    Marketing: 0,
    Sales: 0,
  });
  const [result, setResult] = useState<ArenaCategoryId | null>(null);

  const handleAnswer = (delta: Partial<Record<ArenaCategoryId, number>>) => {
    const next: Record<ArenaCategoryId, number> = {
      Coding: scores.Coding + (delta.Coding ?? 0),
      Marketing: scores.Marketing + (delta.Marketing ?? 0),
      Sales: scores.Sales + (delta.Sales ?? 0),
    };
    setScores(next);

    if (step + 1 < QUIZ_QUESTIONS.length) {
      setStep(step + 1);
      return;
    }

    const best = (['Coding', 'Marketing', 'Sales'] as ArenaCategoryId[]).sort(
      (a, b) => next[b] - next[a],
    )[0];
    setResult(best);
  };

  const handleReset = () => {
    setStep(0);
    setScores({ Coding: 0, Marketing: 0, Sales: 0 });
    setResult(null);
  };

  const activeMeta = result ? TRACK_META[result] : null;
  const ResultIcon = activeMeta?.Icon;

  return (
    <div className="rounded-2xl border border-electric-cyan/50 bg-deep-black p-6 sm:p-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-electric-cyan">
            <Compass className="w-4 h-4" aria-hidden="true" />
            Find Your Arena • 2-Step Skill Quiz
          </span>
          <h3 className="font-headline text-headline-md text-on-surface">
            Not sure which category fits you best?
          </h3>
        </div>
        {(step > 0 || result) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-xs uppercase cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Retake
          </button>
        )}
      </div>

      {!result ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs font-label uppercase text-on-surface-variant">
            <span>
              Question {step + 1} of {QUIZ_QUESTIONS.length}
            </span>
            <div className="flex gap-1.5">
              {QUIZ_QUESTIONS.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 w-8 rounded-full transition-colors ${
                    idx <= step ? 'bg-electric-cyan' : 'bg-surface-container'
                  }`}
                />
              ))}
            </div>
          </div>

          <p className="font-headline text-title-lg text-on-surface">
            {QUIZ_QUESTIONS[step].prompt}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {QUIZ_QUESTIONS[step].options.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleAnswer(opt.scores)}
                className="text-left rounded-xl border border-outline-variant bg-surface-container-lowest hover:border-electric-pink hover:bg-surface-container p-4 space-y-1 transition-all cursor-pointer group"
              >
                <span className="font-headline text-title-md text-on-surface block group-hover:text-bright-yellow transition-colors">
                  {opt.label}
                </span>
                <span className="font-body text-xs text-on-surface-variant block">
                  {opt.detail}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : activeMeta && ResultIcon ? (
        <div className={`rounded-xl border-2 ${activeMeta.borderClass} bg-surface-container-lowest p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5`}>
          <div className="space-y-2 max-w-xl">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-xs uppercase ${activeMeta.badgeBg}`}>
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Recommended Track: {result}
            </span>
            <h4 className={`font-display text-2xl sm:text-3xl font-bold flex items-center gap-2 ${activeMeta.accentText}`}>
              <ResultIcon className="w-6 h-6 shrink-0" aria-hidden={true} />
              <span>{result}</span>
            </h4>
            <p className="font-body text-body-sm text-on-surface-variant">
              {activeMeta.reason} You can also explore or combine any of the three categories independently.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenArena(result)}
              className="magnetic-btn ea-register-btn inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-label text-label-lg uppercase cursor-pointer whitespace-nowrap"
            >
              <span className="relative z-10">Register Now — {result}</span>
              <ArrowRight className="w-4 h-4 relative z-10" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
