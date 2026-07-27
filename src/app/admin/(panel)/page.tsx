import Link from "next/link";
import { getAdminListings } from "@/lib/listings";
import { formatDateTime, formatIdr } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { StateBlock } from "@/components/StateBlock";
import { buttonClasses } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { deleteListingAction } from "./actions";
import { TransitionButtons } from "./transition-buttons";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { error } = await searchParams;
  const errorMessage = typeof error === "string" ? error : undefined;
  const listings = await getAdminListings();

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">
          Kelola Listing
        </h1>
        <Link href="/admin/listings/new" className={buttonClasses("primary")}>
          + Tambah Listing
        </Link>
      </div>
      {errorMessage ? (
        <p role="alert" className="rounded-md bg-sold-bg p-4 text-sm text-sold-ink">
          {errorMessage}
        </p>
      ) : null}
      {listings.length === 0 ? (
        <StateBlock
          title="Belum ada iklan."
          body="Pasang iklan pertama kamu, prosesnya sekitar 5 menit."
          actionHref="/admin/listings/new"
          actionLabel="Pasang iklan"
        />
      ) : (
        <div className="overflow-x-auto rounded-md bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th scope="col" className="bg-neutral p-4 text-left font-semibold text-ink-muted">
                  Mobil
                </th>
                <th scope="col" className="bg-neutral p-4 text-left font-semibold text-ink-muted">
                  Harga
                </th>
                <th scope="col" className="bg-neutral p-4 text-left font-semibold text-ink-muted">
                  Status
                </th>
                <th scope="col" className="bg-neutral p-4 text-left font-semibold text-ink-muted">
                  Diubah
                </th>
                <th scope="col" className="bg-neutral p-4 text-left font-semibold text-ink-muted">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {listings.map((listing) => (
                <tr key={listing.id}>
                  <td className="border-t border-hairline p-4">
                    <span className="font-semibold text-ink">
                      {listing.make} {listing.model}
                    </span>
                    <span className="block text-xs text-ink-muted">{listing.year}</span>
                  </td>
                  <td className="border-t border-hairline p-4 font-data">
                    {formatIdr(listing.priceIdr)}
                  </td>
                  <td className="border-t border-hairline p-4">
                    <StatusBadge status={listing.status} />
                  </td>
                  <td className="border-t border-hairline p-4 text-xs text-ink-muted">
                    {formatDateTime(listing.updatedAt)}
                  </td>
                  <td className="border-t border-hairline p-4">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/admin/listings/${listing.id}/edit`}
                        className={buttonClasses("secondary")}
                      >
                        Ubah
                      </Link>
                      <TransitionButtons id={listing.id} status={listing.status} />
                      <ConfirmDialog
                        triggerLabel="Hapus"
                        title="Hapus listing ini?"
                        body={`${listing.make} ${listing.model} (${listing.year}) akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`}
                        confirmLabel="Ya, hapus"
                        action={deleteListingAction.bind(null, listing.id)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
