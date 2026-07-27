import Link from "next/link";
import type { Listing, ListingImage } from "@prisma/client";
import { formatKm } from "@/lib/format";
import { PriceTag } from "./PriceTag";

type ListingWithImages = Listing & { images: ListingImage[] };

export function CarCard({ listing }: { listing: ListingWithImages }) {
  const firstImage = listing.images[0];
  const imageCount = listing.images.length;

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group block overflow-hidden rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-ink"
    >
      <div className="relative">
        {firstImage ? (
          <img
            src={firstImage.url}
            alt={`${listing.make} ${listing.model} ${listing.year}`}
            className="aspect-[4/3] w-full object-cover"
          />
        ) : (
          <div className="flex aspect-[4/3] w-full items-center justify-center bg-neutral">
            <span className="text-sm text-ink-muted">Foto belum diunggah</span>
          </div>
        )}
        {imageCount > 1 ? (
          <span className="absolute bottom-2 right-2 rounded-full bg-ink/70 px-2 py-0.5 text-xs text-white">
            +{imageCount - 1}
          </span>
        ) : null}
      </div>
      <PriceTag priceIdr={listing.priceIdr} size="card" />
      <div className="space-y-2 p-4">
        <h3 className="text-base font-semibold text-ink group-hover:underline">
          {listing.make} {listing.model} ({listing.year})
        </h3>
        <p className="font-data text-sm text-ink-muted">
          {formatKm(listing.mileageKm)} · {listing.transmission} · {listing.fuelType} ·{" "}
          {listing.location}
        </p>
      </div>
    </Link>
  );
}
