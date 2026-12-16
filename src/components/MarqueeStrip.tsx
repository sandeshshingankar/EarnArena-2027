import React from 'react';
import { MARQUEE_ITEMS } from '../data/earnArenaData';

export function MarqueeStrip() {
  return (
    <div
      className="bg-surface-container-lowest border-b border-outline-variant py-3.5 overflow-hidden"
      aria-label="EarnArena Highlights Marquee"
    >
      <div className="animate-marquee items-center gap-8 font-headline text-title-md uppercase tracking-wide whitespace-nowrap">
        <div className="flex items-center gap-8 pr-8">
          {MARQUEE_ITEMS.map((item, idx) => (
            <React.Fragment key={`m1-${idx}`}>
              <span className={item.textClass}>{item.text}</span>
              <span className={item.symbolClass}>{item.symbol}</span>
            </React.Fragment>
          ))}
        </div>
        <div className="flex items-center gap-8 pr-8" aria-hidden="true">
          {MARQUEE_ITEMS.map((item, idx) => (
            <React.Fragment key={`m2-${idx}`}>
              <span className={item.textClass}>{item.text}</span>
              <span className={item.symbolClass}>{item.symbol}</span>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
