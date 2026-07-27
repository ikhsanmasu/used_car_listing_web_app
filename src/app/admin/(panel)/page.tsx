import Link from "next/link";
import { getAdminListings } from "@/lib/listings";
import { formatDateTime, formatIdr } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState } from "@/components/EmptyState";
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
        <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Kelola Listing</h1>
        <Link href="/admin/listings/new" className={buttonClasses("primary")}>
          + Tambah Listing
        </Link>
      </div>
      {errorMessage ? (
        <p role="alert" className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          {errorMessage}
        </p>
      ) : null}
      {listings.length === 0 ? (
        <EmptyState
          title="Belum ada listing."
          body="Buat listing pertama kamu untuk mulai menjual."
          actionHref="/admin/listings/new"
          actionLabel="+ Tambah Listing"
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th scope="col" className="bg-slate-100 p-4 text-left font-semibold text-slate-600">
                  Mobil
                </th>
                <th scope="col" className="bg-slate-100 p-4 text-left font-semibold text-slate-600">
                  Harga
                </th>
                <th scope="col" className="bg-slate-100 p-4 text-left font-semibold text-slate-600">
                  Status
                </th>
                <th scope="col" className="bg-slate-100 p-4 text-left font-semibold text-slate-600">
                  Diubah
                </th>
                <th scope="col" className="bg-slate-100 p-4 text-left font-semibold text-slate-600">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {listings.map((listing) => (
                <tr key={listing.id}>
                  <td className="border-t border-slate-200 p-4">
                    <span className="font-semibold text-slate-900">
                      {listing.make} {listing.model}
                    </span>
                    <span className="block text-xs text-slate-500">{listing.year}</span>
                  </td>
                  <td className="border-t border-slate-200 p-4">{formatIdr(listing.priceIdr)}</td>
                  <td className="border-t border-slate-200 p-4">
                    <StatusBadge status={listing.status} />
                  </td>
                  <td className="border-t border-slate-200 p-4 text-xs text-slate-500">
                    {formatDateTime(listing.updatedAt)}
                  </td>
                  <td className="border-t border-slate-200 p-4">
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
