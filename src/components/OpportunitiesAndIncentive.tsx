import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ArenaCategoryId, EARNARENA_CONFIG, TOP_50_IMAGE_URL } from '../data/earnArenaData';
import { ResilientImage } from './ResilientImage';

interface OpportunitiesAndIncentiveProps {
  onOpenArena: (preset?: ArenaCategoryId) => void;
}

export function OpportunitiesAndIncentive({ onOpenArena }: OpportunitiesAndIncentiveProps) {
  return (
    <>
      <section id="opportunities" className="bg-deep-black py-16 lg:py-20 border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-surface-container-lowest border-2 border-electric-lime rounded-xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 overflow-hidden rounded-xl border border-outline-variant">
              <ResilientImage
                src={TOP_50_IMAGE_URL}
                alt="Top performing students collaborating on real-world coding, marketing, and sales projects"
                fallbackTitle="TOP 50 PERFORMERS"
                className="w-full h-72 sm:h-80 object-cover"
              />
            </div>

            <div className="lg:col-span-7 space-y-5">
              <span className="inline-block px-3.5 py-1.5 rounded-full bg-electric-lime text-on-electric-lime font-label text-label-md uppercase">
                TOP 50 PERFORMERS • ALL CATEGORIES
              </span>
              <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
                YOUR PERFORMANCE COULD OPEN YOUR NEXT CAREER DOOR.
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant">
                Eligible top performers across <strong className="text-on-surface">Coding, Marketing, and Sales</strong>{' '}
                may be shortlisted for relevant interview opportunities, subject to confirmed openings and official selection criteria.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-deep-black border border-electric-lime/60 font-label text-label-md text-on-surface">
                  Real-world project experience
                </div>
                <div className="p-3 rounded-lg bg-deep-black border border-electric-lime/60 font-label text-label-md text-on-surface">
                  Professional exposure
                </div>
                <div className="p-3 rounded-lg bg-deep-black border border-electric-lime/60 font-label text-label-md text-on-surface">
                  Skill &amp; portfolio development
                </div>
                <div className="p-3 rounded-lg bg-deep-black border border-electric-lime/60 font-label text-label-md text-on-surface">
                  Relevant interview opportunities
                </div>
              </div>

              <p className="font-body text-body-sm text-on-surface-variant text-balance">
                Participation and shortlisting do not guarantee jobs, internships, placements, or unconfirmed interview calls.
              </p>

              <button
                type="button"
                onClick={() => onOpenArena()}
                className="magnetic-btn inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-electric-lime text-on-electric-lime font-label text-label-lg uppercase hover:opacity-95 cursor-pointer whitespace-nowrap"
              >
                <span>START MY HUSTLE — ENTER TOP 50</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-deep-black py-14 border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-surface-container-lowest border border-outline rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-deep-black border border-outline-variant font-label text-label-sm text-on-surface-variant uppercase">
                CONDITIONAL REFERRAL INCENTIVE
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                BRING 1 CLIENT. GET ₹50 BACK.
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Bring one genuine paying client through CyphrWeb and become eligible to receive ₹50 back after verification.
              </p>
            </div>
            <ul className="space-y-1.5 font-body text-body-sm text-on-surface-variant shrink-0">
              <li>• One verified paying client is required.</li>
              <li>• No verified client means no cashback.</li>
              <li>• Not automatically provided or deducted from initial fee.</li>
              <li>• Eligibility is subject to official competition rules.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-surface-container-lowest py-14 border-b border-outline-variant">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-headline text-headline-lg text-on-surface">
              Registration starts at{' '}
              <span className="tabular-nums text-electric-pink">₹{EARNARENA_CONFIG.feePerCategory}</span> per category.
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Participants may select one, two, or all three main categories. Multiple subcategories within the same main category do not attract additional registration fees. Detailed fee and payment instructions are provided inside the registration flow.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenArena()}
            className="magnetic-btn bg-electric-pink px-7 py-4 rounded-lg text-on-electric-pink font-label text-title-md uppercase whitespace-nowrap hover:opacity-95 cursor-pointer shrink-0"
          >
            COUNT ME IN →
          </button>
        </div>
      </section>
    </>
  );
}
