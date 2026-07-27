"use client";

import { useState } from "react";
import type { Listing, ListingImage } from "@prisma/client";
import { CarCard } from "./CarCard";

type ListingWithImages = Listing & { images: ListingImage[] };

export function CarCardList({ items }: { items: ListingWithImages[] }) {
  const [showAll, setShowAll] = useState(false);

  return (
    <div className="space-y-6">
      {/* Master toggle */}
      <button
        type="button"
        onClick={() => setShowAll((prev) => !prev)}
        className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold text-ink-muted ring-1 ring-hairline hover:text-ink hover:ring-ink-muted focus:outline-none focus:ring-2 focus:ring-ink"
      >
        {showAll ? "Sembunyikan semua detail" : "Lihat semua detail"}
      </button>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((listing) => (
          <CarCard
            key={listing.id}
            listing={listing}
            expanded={showAll}
            onToggle={() => setShowAll((prev) => !prev)}
          />
        ))}
      </div>
    </div>
  );
}
