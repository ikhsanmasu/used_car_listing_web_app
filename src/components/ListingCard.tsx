import Link from "next/link";
import type { Listing } from "@prisma/client";
import { formatIdr, formatKm } from "@/lib/format";

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      href={`/listings/${listing.id}`}
      className="block overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      {listing.imageUrl ? (
        <img
          src={listing.imageUrl}
          alt={`${listing.make} ${listing.model} ${listing.year}`}
          className="aspect-video w-full object-cover"
        />
      ) : (
        <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 bg-slate-100">
          <span className="text-4xl" aria-hidden="true">
            🚗
          </span>
          <span className="text-xs text-slate-400">Foto belum tersedia</span>
        </div>
      )}
      <div className="space-y-2 p-4">
        <h3 className="text-base font-semibold text-slate-900">
          {listing.make} {listing.model} ({listing.year})
        </h3>
        <p className="text-lg font-semibold text-slate-900">{formatIdr(listing.priceIdr)}</p>
        <p className="text-xs text-slate-500">{formatKm(listing.mileageKm)}</p>
      </div>
    </Link>
  );
}
