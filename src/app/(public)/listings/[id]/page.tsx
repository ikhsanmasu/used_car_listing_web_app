import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicListing } from "@/lib/listings";
import { formatKm } from "@/lib/format";
import { PriceTag } from "@/components/PriceTag";
import { SpecTable } from "@/components/SpecTable";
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

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/"
        className="inline-block rounded-md px-2 py-1 text-sm text-ink-muted hover:text-ink focus:outline-none focus:ring-2 focus:ring-ink"
      >
        ← Kembali ke daftar
      </Link>
      <article className="overflow-hidden rounded-md bg-white">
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
        <PriceTag priceIdr={listing.priceIdr} size="detail" />
        <div className="space-y-6 p-6">
          <div className="flex items-start justify-between gap-4">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">
              {listing.make} {listing.model} ({listing.year})
            </h1>
            {listing.status === "SOLD" ? <StatusBadge status={listing.status} /> : null}
          </div>
          <section>
            <h2 className="mb-2 font-display text-xl font-bold tracking-tight text-ink">
              Spesifikasi
            </h2>
            <SpecTable
              rows={[
                { label: "Merek", value: listing.make },
                { label: "Model", value: listing.model },
                { label: "Tahun", value: String(listing.year) },
                { label: "Kilometer", value: formatKm(listing.mileageKm) },
                { label: "Transmisi", value: listing.transmission },
                { label: "Bahan bakar", value: listing.fuelType },
                { label: "Lokasi", value: listing.location },
              ]}
            />
          </section>
          <section>
            <h2 className="mb-2 font-display text-xl font-bold tracking-tight text-ink">
              Deskripsi
            </h2>
            <p className="whitespace-pre-line text-base text-ink">{listing.description}</p>
          </section>
        </div>
      </article>
    </div>
  );
}
