import React from 'react';
import { Calendar, Code2, Sparkles, Trophy, TrendingUp } from 'lucide-react';

const HIGHLIGHTS = [
  {
    id: 'categories',
    metric: '03',
    label: 'Skill Categories',
    detail: 'Coding, Marketing & Sales — pick 1, 2, or all 3.',
    icon: Code2,
    borderClass: 'border-electric-cyan',
    iconClass: 'text-electric-cyan',
  },
  {
    id: 'sprints',
    metric: '02',
    label: 'Sprints',
    detail: 'Sprint 01 & Sprint 02 across Sales & Marketing and Coding.',
    icon: Calendar,
    borderClass: 'border-electric-pink',
    iconClass: 'text-electric-pink',
  },
  {
    id: 'earning',
    metric: '₹10K+',
    label: 'Opportunity to earn ₹10,000+',
    detail: 'Potential earnings from paid work — depends on performance.',
    icon: TrendingUp,
    borderClass: 'border-bright-yellow',
    iconClass: 'text-bright-yellow',
  },
  {
    id: 'rewards',
    metric: '60',
    label: 'Reward Recipients',
    detail: "Across 2 sprints — Movie, DJ, Wet'nJoy, Goa or Manali.",
    icon: Sparkles,
    borderClass: 'border-electric-purple',
    iconClass: 'text-electric-purple',
  },
  {
    id: 'top50',
    metric: '50',
    label: 'Interview Opportunities',
    detail: '50 eligible performers receive interview-call opportunities.',
    icon: Trophy,
    borderClass: 'border-electric-lime',
    iconClass: 'text-electric-lime',
  },
];

export function HighlightsSection() {
  return (
    <section
      id="highlights"
      className="bg-surface-container-lowest py-12 lg:py-16 border-b border-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.id}
                className={`interactive-card bg-deep-black border-2 ${item.borderClass} rounded-xl p-5 flex flex-col justify-between gap-4`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-display text-3xl font-bold tabular-nums ${item.iconClass}`}>
                    {item.metric}
                  </span>
                  <span
                    className={`w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center shrink-0 ${item.iconClass}`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                </div>
                <div className="space-y-1">
                  <h2 className="font-headline text-title-md text-on-surface uppercase">
                    {item.label}
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant leading-snug">
                    {item.detail}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
