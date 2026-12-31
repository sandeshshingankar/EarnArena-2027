import React, { useState } from 'react';
import { Award, CheckCircle2, Code2, FileText, Megaphone, Sparkles, TrendingUp } from 'lucide-react';
import type { ArenaCategoryId } from '../data/earnArenaData';

interface SampleCase {
  id: ArenaCategoryId;
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  accentText: string;
  accentBorder: string;
  badgeBg: string;
  projectTitle: string;
  deliverable: string;
  skills: string[];
  resumeBullet: string;
}

const SAMPLE_CASES: readonly SampleCase[] = [
  {
    id: 'Coding',
    Icon: Code2,
    accentText: 'text-electric-cyan',
    accentBorder: 'border-electric-cyan/50',
    badgeBg: 'bg-electric-cyan text-on-electric-cyan',
    projectTitle: 'Local Business Booking Web App',
    deliverable: 'Shipped responsive booking interface with automated lead alerts',
    skills: ['React', 'TypeScript', 'API Integration', 'UX Polish'],
    resumeBullet:
      'Built and deployed a responsive booking web app for a real client brief, streamlining inquiry capture and mobile usability.',
  },
  {
    id: 'Marketing',
    Icon: Megaphone,
    accentText: 'text-electric-pink',
    accentBorder: 'border-electric-pink/50',
    badgeBg: 'bg-electric-pink text-on-electric-pink',
    projectTitle: 'Short-Form Launch Campaign',
    deliverable: 'Created 5-part reels storyboard, hook scripts, and campaign calendar',
    skills: ['Content Strategy', 'Reels', 'Ad Copy', 'Analytics'],
    resumeBullet:
      'Executed a multi-post social launch strategy featuring short-form video scripts and conversion-focused copywriting.',
  },
  {
    id: 'Sales',
    Icon: TrendingUp,
    accentText: 'text-electric-lime',
    accentBorder: 'border-electric-lime/50',
    badgeBg: 'bg-electric-lime text-on-electric-lime',
    projectTitle: 'B2B Outreach & Pitch Deck',
    deliverable: 'Structured cold outreach sequence, discovery notes, and proposal pitch',
    skills: ['B2B Outreach', 'Pitching', 'Discovery', 'Negotiation'],
    resumeBullet:
      'Led structured business outreach and discovery pitches from lead qualification to client proposal presentation.',
  },
];

export function AchievementPreview() {
  const [activeTrack, setActiveTrack] = useState<ArenaCategoryId>('Coding');
  const current = SAMPLE_CASES.find((c) => c.id === activeTrack) ?? SAMPLE_CASES[0];
  const Icon = current.Icon;

  return (
    <div className="rounded-2xl border border-electric-purple/55 bg-surface-container-lowest p-6 sm:p-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-deep-black border border-electric-purple/60 font-label text-label-sm uppercase text-electric-purple">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Achievement Preview
            </span>
            <span className="px-2.5 py-1 rounded-full border border-bright-yellow/60 bg-bright-yellow/10 font-label text-[11px] uppercase tracking-wider text-bright-yellow">
              Sample Example Only
            </span>
          </div>
          <h3 className="font-display text-headline-lg text-on-surface">
            FROM SPRINT TASK TO RESUME PROOF
          </h3>
          <p className="font-body text-body-sm text-on-surface-variant">
            See an illustrative example of how real-world sprint work can be presented inside your portfolio and resume.
          </p>
        </div>

        <div
          className="inline-flex rounded-xl border border-outline-variant bg-deep-black p-1 gap-1 self-start lg:self-auto"
          role="group"
          aria-label="Select achievement preview track"
        >
          {SAMPLE_CASES.map((item) => {
            const selected = item.id === activeTrack;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveTrack(item.id)}
                className={`px-3.5 py-2 rounded-lg font-label text-xs uppercase transition-colors cursor-pointer ${
                  selected
                    ? item.badgeBg
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.id}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Sample Portfolio Card */}
        <article className={`rounded-xl border-2 ${current.accentBorder} bg-deep-black p-5 sm:p-6 space-y-4`}>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-label text-xs uppercase text-on-surface-variant">
              <Award className={`w-4 h-4 ${current.accentText}`} aria-hidden="true" />
              Portfolio Card (Sample)
            </span>
            <span className={`px-2 py-0.5 rounded font-label text-[10px] uppercase ${current.badgeBg}`}>
              {current.id}
            </span>
          </div>
          <div className="space-y-1.5">
            <h4 className="font-headline text-title-lg text-on-surface flex items-center gap-2">
              <Icon className={`w-5 h-5 shrink-0 ${current.accentText}`} aria-hidden={true} />
              <span>{current.projectTitle}</span>
            </h4>
            <p className="font-body text-body-sm text-on-surface-variant">
              {current.deliverable}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {current.skills.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 rounded-md border border-outline-variant bg-surface-container-lowest font-label text-[11px] text-on-surface"
              >
                {skill}
              </span>
            ))}
          </div>
        </article>

        {/* Sample Resume Bullet Card */}
        <article className="rounded-xl border border-outline-variant bg-deep-black p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 font-label text-xs uppercase text-on-surface-variant">
              <FileText className="w-4 h-4 text-bright-yellow" aria-hidden="true" />
              Resume Line (Sample)
            </span>
            <div className="rounded-lg border border-outline-variant/80 bg-surface-container-lowest p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-label">
                <span className="text-on-surface uppercase">EarnArena 2027 • {current.id} Track</span>
                <span className="text-bright-yellow uppercase">Example</span>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant leading-relaxed flex items-start gap-2">
                <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${current.accentText}`} aria-hidden="true" />
                <span>{current.resumeBullet}</span>
              </p>
            </div>
          </div>
          <p className="font-body text-[11px] text-on-surface-variant/85">
            Illustrative sample only — actual portfolio entries depend on the real projects you complete.
          </p>
        </article>
      </div>
    </div>
  );
}
