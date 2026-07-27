"use client";

import { useCallback, useState } from "react";
import type { ReactNode } from "react";
import type { Listing, ListingImage } from "@prisma/client";
import { formatIdr, formatKm, formatCc, formatTax } from "@/lib/format";
import { EditListingModal } from "@/components/EditListingModal";
import type { FormState } from "@/app/admin/(panel)/actions";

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

export function KanbanCard({
  listing,
  actions,
  updateAction,
}: {
  listing: ListingWithImages;
  actions: ReactNode;
  updateAction: (id: string, _prev: FormState, formData: FormData) => Promise<FormState>;
}) {
  const [expanded, setExpanded] = useState(false);
  const firstImage = listing.images[0];
  const showDetail = hasDetail(listing);

  const onDragStart = useCallback(
    (e: React.DragEvent) => {
      e.dataTransfer.setData("text/plain", JSON.stringify({ id: listing.id, status: listing.status }));
      e.dataTransfer.effectAllowed = "move";
    },
    [listing.id, listing.status]
  );

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="group cursor-grab rounded-md bg-paper border border-border hover:bg-surface active:cursor-grabbing transition-colors"
    >
      {/* Thumbnail + info row */}
      <div className="pointer-events-none flex gap-3 p-2.5">
        <div className="h-24 w-[100px] shrink-0 overflow-hidden rounded-md bg-border">
          {firstImage ? (
            <img
              src={firstImage.url}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <span className="text-[10px] text-ink-muted">No foto</span>
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <span className="block font-body font-medium text-sm text-ink truncate">
            {listing.make} {listing.model} ({listing.year})
          </span>
          <p className="font-data text-sm text-ink">{formatIdr(listing.priceIdr)}</p>
          <p className="text-xs text-steel truncate">
            {formatKm(listing.mileageKm)} · {listing.transmission} · {listing.location}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="pointer-events-auto flex flex-wrap items-center gap-0.5 border-t border-border px-2.5 py-1.5">
        <EditListingModal listing={listing} updateAction={updateAction} />
        {actions}
        {showDetail ? (
          <button
            type="button"
            title={expanded ? "Sembunyikan detail" : "Lihat detail"}
            onClick={() => setExpanded((p) => !p)}
            className="ml-auto inline-flex items-center justify-center rounded-md p-1 text-ink-muted hover:bg-surface hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {expanded ? (
                <path d="M18 15l-6-6-6 6" />
              ) : (
                <path d="M6 9l6 6 6-6" />
              )}
            </svg>
          </button>
        ) : null}
      </div>

      {/* Expandable detail */}
      {showDetail && expanded ? (
        <div className="border-t border-border px-3 py-2.5">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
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
        </div>
      ) : null}
    </div>
  );
}
