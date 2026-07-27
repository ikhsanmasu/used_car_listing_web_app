"use client";

import Link from "next/link";
import type { Listing, ListingImage } from "@prisma/client";
import { formatKm, formatCc, formatTax } from "@/lib/format";
import { PriceTag } from "./PriceTag";
import { AIButton } from "./AIButton";

type ListingWithImages = Listing & { images: ListingImage[] };

function hasDetail(listing: ListingWithImages): boolean {
  return (
    listing.plate !== "" ||
    listing.color !== "" ||
    listing.engineCc > 0 ||
    listing.ownerCount > 0 ||
    listing.taxYear > 0
  );
}

export function CarCard({
  listing,
  expanded,
  onToggle,
}: {
  listing: ListingWithImages;
  expanded: boolean;
  onToggle: () => void;
}) {
  const firstImage = listing.images[0];
  const imageCount = listing.images.length;
  const showDetail = hasDetail(listing);

  return (
    <article className="group overflow-hidden rounded-md bg-white focus-within:ring-2 focus-within:ring-ink">
      <Link
        href={`/listings/${listing.id}`}
        className="block focus:outline-none"
        tabIndex={-1}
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

      {showDetail ? (
        <div className="border-t border-hairline px-4 pb-4">
          <div className="flex items-center gap-2 py-2">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onToggle();
              }}
              className="flex flex-1 items-center gap-1 text-xs font-semibold text-ink-muted hover:text-ink focus:outline-none focus:ring-2 focus:ring-ink"
            >
              <span className={`transition-transform ${expanded ? "rotate-90" : ""}`}>▸</span>
              {expanded ? "Sembunyikan detail" : "Lihat detail"}
            </button>
            <AIButton listingId={listing.id} />
          </div>
          {expanded ? (
            <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              {listing.plate ? (
                <>
                  <span className="text-ink-muted">Plat nomor</span>
                  <span className="font-data">{listing.plate}</span>
                </>
              ) : null}
              {listing.color ? (
                <>
                  <span className="text-ink-muted">Warna</span>
                  <span>{listing.color}</span>
                </>
              ) : null}
              {listing.engineCc > 0 ? (
                <>
                  <span className="text-ink-muted">Mesin</span>
                  <span className="font-data">{formatCc(listing.engineCc)}</span>
                </>
              ) : null}
              {listing.ownerCount > 0 ? (
                <>
                  <span className="text-ink-muted">Pemilik ke</span>
                  <span className="font-data">{listing.ownerCount === 3 ? "3+" : String(listing.ownerCount)}</span>
                </>
              ) : null}
              {listing.taxYear > 0 ? (
                <>
                  <span className="text-ink-muted">Pajak</span>
                  <span className="font-data">{formatTax(listing.taxMonth, listing.taxYear)}</span>
                </>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
