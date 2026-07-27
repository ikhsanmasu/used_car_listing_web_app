"use client";

import { useState } from "react";
import type { Listing, ListingImage } from "@prisma/client";
import { CarCard } from "./CarCard";

type ListingWithImages = Listing & { images: ListingImage[] };

export function CarCardList({ items }: { items: ListingWithImages[] }) {
  const [showAll, setShowAll] = useState(false);

  return (
    <div className="space-y-5">
      {/* Master toggle */}
      <button
        type="button"
        onClick={() => setShowAll((prev) => !prev)}
        className="text-xs text-steel uppercase tracking-wider hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
      >
        {showAll ? "Sembunyikan semua detail" : "Lihat semua detail"}
      </button>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
