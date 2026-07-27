"use client";

import { useState, useCallback } from "react";
import type { ReactNode } from "react";
import type { Listing, ListingImage, ListingStatus } from "@prisma/client";
import type { FormState } from "@/app/admin/(panel)/actions";
import { KanbanCard } from "@/components/KanbanCard";
import { QuickCreateModal } from "@/components/QuickCreateModal";

type ListingWithImages = Listing & { images: ListingImage[] };

const COLUMNS = [
  { status: "DRAFT" as const, label: "Draft" },
  { status: "PUBLISHED" as const, label: "Tayang" },
  { status: "SOLD" as const, label: "Terjual" },
];

const ALLOWED: Record<string, string[]> = {
  DRAFT: ["PUBLISHED"],
  PUBLISHED: ["SOLD", "DRAFT"],
  SOLD: [],
};

function KanbanColumn({
  status,
  label,
  items,
  dragOver,
  canDrop,
  actionsMap,
  createAction,
  updateAction,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragStart,
  onDragEnd,
}: {
  status: string;
  label: string;
  items: ListingWithImages[];
  dragOver: string | null;
  canDrop: (s: string) => boolean;
  actionsMap: Map<string, ReactNode>;
  createAction?: (_prev: FormState, formData: FormData) => Promise<FormState>;
  updateAction?: (id: string, _prev: FormState, formData: FormData) => Promise<FormState>;
  onDragOver: (s: string) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onDragStart: (s: string) => void;
  onDragEnd: () => void;
}) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

  const processed = (() => {
    let result = items;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (l) => l.make.toLowerCase().includes(q) || l.model.toLowerCase().includes(q)
      );
    }

    const sorted = [...result];
    switch (sort) {
      case "price-asc": sorted.sort((a, b) => a.priceIdr - b.priceIdr); break;
      case "price-desc": sorted.sort((a, b) => b.priceIdr - a.priceIdr); break;
      case "mileage-asc": sorted.sort((a, b) => a.mileageKm - b.mileageKm); break;
      case "year-desc": sorted.sort((a, b) => b.year - a.year); break;
      default: sorted.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }

    return sorted;
  })();

  const isDropTarget = dragOver === status && canDrop(status);

  return (
    <div
      className={`flex flex-col rounded-md p-4 space-y-3 min-h-[200px] transition-colors ${
        isDropTarget
          ? "border-2 border-dashed border-clay bg-clay-light/50"
          : "bg-surface"
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        if (canDrop(status)) {
          e.dataTransfer.dropEffect = "move";
          onDragOver(status);
        }
      }}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {/* Column header */}
      <div className="flex items-center gap-2">
        <h2 className="font-display text-sm font-semibold italic text-ink">{label}</h2>
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-paper px-1.5 text-xs font-semibold text-ink-muted">
          {processed.length}
        </span>
        {status === "DRAFT" && createAction ? (
          <QuickCreateModal createAction={createAction} />
        ) : null}
      </div>

      {/* Per-column search + sort */}
      <div className="flex gap-1">
        <div className="relative flex-1">
          <svg
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari…"
            className="w-full rounded-md border border-border bg-paper py-1.5 pl-8 pr-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="w-[110px] shrink-0 rounded-md border border-border bg-paper px-1.5 py-1.5 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
        >
          <option value="newest">Terbaru</option>
          <option value="price-asc">Trmurah</option>
          <option value="price-desc">Trmahal</option>
          <option value="mileage-asc">KM ↓</option>
          <option value="year-desc">Thn ↓</option>
        </select>
      </div>

      {/* Cards */}
      {processed.length === 0 ? (
        <p className="text-sm text-ink-muted italic">
          {search ? "Tidak cocok." : isDropTarget ? "Lepas di sini..." : "Belum ada listing."}
        </p>
      ) : (
        <div className="space-y-2">
          {processed.map((listing) => (
            <div
              key={listing.id}
              onDragStart={() => onDragStart(listing.status)}
              onDragEnd={onDragEnd}
            >
              <KanbanCard
                listing={listing}
                actions={actionsMap.get(listing.id)}
                updateAction={updateAction!}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function KanbanBoard({
  columns,
  actionsMap,
  moveAction,
  createAction,
  updateAction,
}: {
  columns: { DRAFT: ListingWithImages[]; PUBLISHED: ListingWithImages[]; SOLD: ListingWithImages[] };
  actionsMap: Map<string, ReactNode>;
  moveAction: (id: string, to: ListingStatus) => Promise<void>;
  createAction: (_prev: FormState, formData: FormData) => Promise<FormState>;
  updateAction: (id: string, _prev: FormState, formData: FormData) => Promise<FormState>;
}) {
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [dragStatus, setDragStatus] = useState<string | null>(null);

  const canDrop = useCallback(
    (colStatus: string) => {
      if (!dragStatus) return false;
      return ALLOWED[dragStatus]?.includes(colStatus) ?? false;
    },
    [dragStatus]
  );

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {COLUMNS.map(({ status, label }) => (
        <KanbanColumn
          key={status}
          status={status}
          label={label}
          items={columns[status]}
          dragOver={dragOver}
          canDrop={canDrop}
          actionsMap={actionsMap}
          createAction={status === "DRAFT" ? createAction : undefined}
          updateAction={updateAction}
          onDragOver={setDragOver}
          onDragLeave={() => setDragOver(null)}
          onDrop={async (e) => {
            e.preventDefault();
            setDragOver(null);
            setDragStatus(null);
            try {
              const data = JSON.parse(e.dataTransfer.getData("text/plain"));
              if (data.status !== status && canDrop(status)) {
                await moveAction(data.id, status as ListingStatus);
              }
            } catch {
              // parse error — ignore
            }
          }}
          onDragStart={setDragStatus}
          onDragEnd={() => {
            setDragStatus(null);
            setDragOver(null);
          }}
        />
      ))}
    </div>
  );
}
