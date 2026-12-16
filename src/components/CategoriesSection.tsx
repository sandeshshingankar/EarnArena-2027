import React from 'react';
import { ARENA_CATEGORIES, ArenaCategoryId } from '../data/earnArenaData';
import { ResilientImage } from './ResilientImage';

interface CategoriesSectionProps {
  onOpenArena: (preset?: ArenaCategoryId) => void;
}

export function CategoriesSection({ onOpenArena }: CategoriesSectionProps) {
  return (
    <section
      id="categories"
      className="bg-surface-container-lowest py-16 lg:py-20 border-b border-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-10 max-w-3xl">
          <span className="inline-block px-3 py-1 rounded-full bg-deep-black border border-outline text-on-surface font-label text-label-md uppercase mb-3">
            03 COMPETITION CATEGORIES
          </span>
          <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface">
            CHOOSE YOUR ARENA.
          </h2>
          <p className="font-body text-body-lg text-on-surface-variant mt-2">
            Compete in one category or combine Coding, Marketing, and Sales. Subcategories are selected inside the official registration flow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {ARENA_CATEGORIES.map((category) => (
            <article
              key={category.id}
              className={`interactive-card group bg-deep-black border-2 ${category.borderClass} rounded-xl overflow-hidden flex flex-col justify-between`}
            >
              <div>
                <div className="overflow-hidden">
                  <ResilientImage
                    src={category.imageUrl}
                    alt={category.imageAlt}
                    fallbackTitle={category.badgeText}
                    className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <span
                    className={`inline-block px-3 py-1 rounded-full ${category.accentBgClass} ${category.accentTextClass} font-label text-label-sm uppercase mb-3`}
                  >
                    {category.badgeText}
                  </span>
                  <h3 className="font-headline text-headline-md text-on-surface mb-2">
                    {category.headline}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {category.description}
                  </p>
                </div>
              </div>
              <div className="p-6 pt-0">
                <button
                  type="button"
                  onClick={() => onOpenArena(category.id)}
                  className={`magnetic-btn w-full py-3.5 px-4 rounded-lg ${category.accentBgClass} ${category.accentTextClass} font-label text-label-lg uppercase hover:opacity-95 cursor-pointer whitespace-nowrap`}
                >
                  {category.ctaLabel}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
