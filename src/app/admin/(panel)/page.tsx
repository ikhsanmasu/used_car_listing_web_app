import { getAdminListings } from "@/lib/listings";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { TransitionButtons } from "./transition-buttons";
import { createListingAction, deleteListingAction, transitionListingAction, updateListingAction } from "./actions";
import { KanbanBoard } from "@/components/KanbanBoard";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { error } = await searchParams;
  const errorMessage = typeof error === "string" ? error : undefined;
  const listings = await getAdminListings();

  const columns = {
    DRAFT: listings.filter((l) => l.status === "DRAFT"),
    PUBLISHED: listings.filter((l) => l.status === "PUBLISHED"),
    SOLD: listings.filter((l) => l.status === "SOLD"),
  };

  const total = listings.length;
  const draftCount = columns.DRAFT.length;
  const publishedCount = columns.PUBLISHED.length;
  const soldCount = columns.SOLD.length;

  // Pre-render actions for each listing on the server so KanbanCard (client)
  // never imports server-only modules. ReactNode is RSC-serializable.
  const actionsMap = new Map(
    listings.map((listing) => [
      listing.id,
      (
        <div key={listing.id} className="contents">
          <TransitionButtons id={listing.id} status={listing.status} />
          <ConfirmDialog
            triggerLabel={
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Hapus">
                <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
            }
            title="Hapus listing ini?"
            body={`${listing.make} ${listing.model} (${listing.year}) akan dihapus permanen.`}
            confirmLabel="Ya, hapus"
            action={deleteListingAction.bind(null, listing.id)}
          />
        </div>
      ),
    ])
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold italic text-ink">
          Kelola Listing
        </h1>
      </div>

      {errorMessage ? (
        <p role="alert" className="rounded-md bg-clay-light p-4 text-sm text-clay">
          {errorMessage}
        </p>
      ) : null}

      {/* Stats bar */}
      <div className="flex gap-8">
        <div>
          <span className="font-data text-2xl text-ink">{total}</span>
          <span className="block text-xs text-steel">Total</span>
        </div>
        <div>
          <span className="font-data text-2xl text-ink">{draftCount}</span>
          <span className="block text-xs text-steel">Draft</span>
        </div>
        <div>
          <span className="font-data text-2xl text-ink">{publishedCount}</span>
          <span className="block text-xs text-steel">Tayang</span>
        </div>
        <div>
          <span className="font-data text-2xl text-ink">{soldCount}</span>
          <span className="block text-xs text-steel">Terjual</span>
        </div>
      </div>

      {listings.length === 0 ? (
        <div className="rounded-md bg-surface p-8 text-center">
          <h2 className="font-display text-xl font-semibold italic text-ink">
            Belum ada iklan.
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Pasang iklan pertama kamu, prosesnya sekitar 5 menit.
          </p>
          <span className="text-sm text-ink-muted">
            Klik tombol + di kolom Draft untuk memasang iklan.
          </span>
        </div>
      ) : (
        <KanbanBoard columns={columns} actionsMap={actionsMap} moveAction={transitionListingAction} createAction={createListingAction} updateAction={updateListingAction} />
      )}
    </div>
  );
}
