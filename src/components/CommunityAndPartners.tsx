import React from 'react';
import { EARNARENA_BRAND_ASSETS, EARNARENA_CONFIG } from '../data/earnArenaData';
import { InstagramIcon, WhatsAppIcon } from './SocialIcons';

export function CommunityAndPartners() {
  return (
    <>
      <section className="bg-deep-black py-16 border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <div className="interactive-card ig-card-border">
              <div className="bg-surface-container-lowest rounded-lg p-6 sm:p-8 h-full flex flex-col justify-between gap-6">
                <div>
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full ig-gradient-badge font-label text-label-sm text-on-surface uppercase mb-4">
                    <InstagramIcon className="w-4 h-4" />
                    <span>OFFICIAL INSTAGRAM</span>
                  </span>
                  <h3 className="font-headline text-headline-md text-on-surface mb-2">
                    YOUR FEED NEEDS MORE OPPORTUNITIES, NOT JUST REELS.
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Follow CyphrWeb for competition updates, exciting opportunities and everything happening inside EarnArena.
                  </p>
                </div>
                <a
                  href={EARNARENA_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="magnetic-btn inline-flex items-center justify-center gap-2.5 px-5 sm:px-6 py-3.5 rounded-lg bg-electric-pink text-on-electric-pink font-label text-label-lg uppercase w-full sm:w-fit max-w-full text-center hover:opacity-95 sm:whitespace-nowrap"
                >
                  <InstagramIcon className="w-5 h-5 shrink-0" />
                  <span>FOLLOW @CYPHRWEB</span>
                </a>
              </div>
            </div>

            <div className="interactive-card bg-surface-container-lowest border-2 border-whatsapp-green rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-whatsapp-green text-on-whatsapp-green font-label text-label-sm uppercase mb-4">
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>OFFICIAL WHATSAPP COMMUNITY</span>
                </span>
                <h3 className="font-headline text-headline-md text-on-surface mb-2">
                  YOUR NEXT OPPORTUNITY MIGHT START WITH A MESSAGE.
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Join the official EarnArena community for competition updates, networking, opportunities and important announcements.
                </p>
              </div>
              <a
                href={EARNARENA_CONFIG.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="magnetic-btn inline-flex items-center justify-center gap-2.5 px-5 sm:px-6 py-3.5 rounded-lg bg-whatsapp-green text-on-whatsapp-green font-label text-label-lg uppercase w-full sm:w-fit max-w-full text-center hover:opacity-95 sm:whitespace-nowrap"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span>JOIN WHATSAPP COMMUNITY</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface-container-lowest py-12 border-b border-outline-variant" aria-label="Organising Partners">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-widest">
            TWO BRANDS. ONE MISSION.
          </span>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 items-stretch">
            <div className="rounded-xl border border-electric-pink/40 bg-[#03020A] px-6 py-5 sm:py-6 flex flex-col items-center justify-center min-h-[128px] shadow-[0_0_28px_rgba(255,33,140,0.12)]">
              <img
                src={EARNARENA_BRAND_ASSETS.cyphrwebLogoUrl}
                alt="CyphrWeb — Gap between Inspiration and Execution"
                width={1280}
                height={720}
                loading="lazy"
                decoding="async"
                className="h-20 sm:h-24 w-auto max-w-full object-contain select-none"
              />
            </div>
            <div className="rounded-xl border border-outline bg-white px-6 py-5 sm:py-6 flex flex-col items-center justify-center min-h-[128px] shadow-sm">
              <img
                src={EARNARENA_BRAND_ASSETS.outs11LogoUrl}
                alt="OUTS11 — Unlock My Campus"
                width={577}
                height={186}
                loading="lazy"
                decoding="async"
                className="h-14 sm:h-16 w-auto max-w-full object-contain select-none"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
