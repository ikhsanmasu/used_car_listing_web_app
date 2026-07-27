import Link from "next/link";
import type { Listing } from "@prisma/client";
import { formatKm } from "@/lib/format";
import { PriceTag } from "./PriceTag";

export function CarCard({ listing }: { listing: Listing }) {
  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group block overflow-hidden rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-ink"
    >
      {listing.imageUrl ? (
        <img
          src={listing.imageUrl}
          alt={`${listing.make} ${listing.model} ${listing.year}`}
          className="aspect-[4/3] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[4/3] w-full items-center justify-center bg-neutral">
          <span className="text-sm text-ink-muted">Foto belum diunggah</span>
        </div>
      )}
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
