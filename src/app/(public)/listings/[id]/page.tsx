import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicListing } from "@/lib/listings";
import { formatIdr, formatKm } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getPublicListing(id);
  if (!listing) notFound();

  const specs = [
    { label: "Merek", value: listing.make },
    { label: "Model", value: listing.model },
    { label: "Tahun", value: String(listing.year) },
    { label: "Kilometer", value: formatKm(listing.mileageKm) },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/"
        className="inline-block rounded-md px-2 py-1 text-sm text-slate-600 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        ← Kembali ke daftar
      </Link>
      <article className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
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
        <div className="space-y-4 p-6">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">
              {listing.make} {listing.model} ({listing.year})
            </h1>
            {listing.status === "SOLD" ? <StatusBadge status={listing.status} /> : null}
          </div>
          <p className="text-2xl font-semibold text-slate-900">{formatIdr(listing.priceIdr)}</p>
          <dl className="grid grid-cols-2 gap-4">
            {specs.map((spec) => (
              <div key={spec.label}>
                <dt className="text-xs text-slate-500">{spec.label}</dt>
                <dd className="text-sm text-slate-700 sm:text-base">{spec.value}</dd>
              </div>
            ))}
          </dl>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-slate-900">Deskripsi</h2>
            <p className="whitespace-pre-line text-sm text-slate-700 sm:text-base">
              {listing.description}
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
