"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import type { Listing, ListingImage } from "@prisma/client";
import { formatKm, formatCc, formatTax } from "@/lib/format";
import { PriceBlock } from "./PriceBlock";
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
  const [imgIdx, setImgIdx] = useState(0);
  const imageCount = listing.images.length;
  const showDetail = hasDetail(listing);

  const prevImage = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setImgIdx((prev) => (prev === 0 ? imageCount - 1 : prev - 1));
    },
    [imageCount]
  );

  const nextImage = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setImgIdx((prev) => (prev === imageCount - 1 ? 0 : prev + 1));
    },
    [imageCount]
  );

  const currentImage = listing.images[imgIdx];

  return (
    <article className="group overflow-hidden bg-surface transition-colors hover:border-l-2 hover:border-clay focus-within:ring-2 focus-within:ring-ink">
      <Link
        href={`/listings/${listing.id}`}
        className="block focus:outline-none"
        tabIndex={-1}
      >
        <div className="relative">
          {currentImage ? (
            <img
              src={currentImage.url}
              alt={`${listing.make} ${listing.model} ${listing.year} (${imgIdx + 1}/${imageCount})`}
              className="aspect-[4/3] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center bg-border">
              <span className="text-sm text-ink-muted">Foto belum diunggah</span>
            </div>
          )}

          {/* Carousel arrows — visible on hover */}
          {imageCount > 1 ? (
            <>
              <button
                type="button"
                onClick={prevImage}
                className="absolute left-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-ink/60 text-paper opacity-0 transition-opacity group-hover:opacity-100 hover:bg-ink/80"
                aria-label="Gambar sebelumnya"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                onClick={nextImage}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-ink/60 text-paper opacity-0 transition-opacity group-hover:opacity-100 hover:bg-ink/80"
                aria-label="Gambar berikutnya"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>

              {/* Dot indicators */}
              <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                {listing.images.map((_, i) => (
                  <span
                    key={i}
                    className={`block h-1.5 rounded-full transition-all ${
                      i === imgIdx ? "w-3 bg-paper" : "w-1.5 bg-paper/60"
                    }`}
                  />
                ))}
              </div>

              {/* Image counter */}
              <span className="absolute bottom-2 right-2 rounded-full bg-ink/70 px-2 py-0.5 text-xs text-paper">
                {imgIdx + 1}/{imageCount}
              </span>
            </>
          ) : null}
        </div>
        <PriceBlock priceIdr={listing.priceIdr} size="card" />
        <div className="space-y-1.5 p-4">
          <h3 className="font-body font-semibold text-base text-ink">
            {listing.make} {listing.model} ({listing.year})
          </h3>
          <p className="font-data text-xs text-steel tracking-wider uppercase">
            {formatKm(listing.mileageKm)} · {listing.transmission} · {listing.fuelType} ·{" "}
            {listing.location}
          </p>
        </div>
      </Link>

      {showDetail ? (
        <div className="border-t border-border px-4 pb-4">
          <div className="flex items-center gap-2 py-2">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onToggle();
              }}
              className="flex flex-1 items-center gap-1 text-xs text-steel hover:text-ink underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
            >
              <span className={`transition-transform ${expanded ? "rotate-90" : ""}`}>&#9654;</span>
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
