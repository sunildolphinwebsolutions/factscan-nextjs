"use client";

import { StoreCollectionItem } from "./types";

interface CollectionsSectionProps {
  collections: StoreCollectionItem[];
  onSelectCollection: (collection: StoreCollectionItem) => void;
}

export default function CollectionsSection({
  collections,
  onSelectCollection,
}: CollectionsSectionProps) {
  return (
    <section
      aria-labelledby="collections-heading"
      className="w-full bg-white px-4 pb-16 pt-1 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1200px]">
        <h2
          id="collections-heading"
          className="text-[26px] font-extrabold tracking-tight text-[#0D5E33] sm:text-[28px]"
        >
          Collections
        </h2>
        <p className="mt-1 text-sm text-[#4B5563]">
          Hand-picked by our nutrition team. Ranked by score only.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {collections.map((collection) => (
            <button
              key={collection.id}
              type="button"
              onClick={() => onSelectCollection(collection)}
              className={`group relative flex min-h-[164px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-left text-white shadow-[0_8px_22px_rgba(0,0,0,0.08)] transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(0,0,0,0.16)] ${collection.gradientClass}`}
            >
              {/* Soft Ambient Glow Behind Illustration */}
              <div
                className="pointer-events-none absolute -right-5 -top-5 h-32 w-32 rounded-full bg-white/12 blur-md transition-transform duration-300 group-hover:scale-110"
                aria-hidden="true"
              />

              {/* Top Frosted Badge */}
              <div className="relative z-10">
                <span className="inline-flex items-center rounded-full bg-white/18 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white/95 backdrop-blur-xs">
                  {collection.badge}
                </span>
              </div>

              {/* Large Right-Side Illustration */}
              <span
                className="pointer-events-none absolute right-4 top-5 select-none text-[64px] leading-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.18)] transition-transform duration-200 ease-out group-hover:scale-110 group-hover:rotate-3"
                aria-hidden="true"
              >
                {collection.icon}
              </span>

              {/* Bottom Text */}
              <div className="relative z-10 mt-8 max-w-[76%]">
                <h3 className="text-[17px] font-extrabold leading-snug tracking-tight text-white">
                  {collection.title}
                </h3>
                <p className="mt-1 text-xs font-medium leading-relaxed text-white/90">
                  {collection.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

