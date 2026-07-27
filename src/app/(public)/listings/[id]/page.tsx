import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicListing } from "@/lib/listings";
import { formatKm, formatCc, formatTax } from "@/lib/format";
import { PriceTag } from "@/components/PriceTag";
import { SpecTable } from "@/components/SpecTable";
import { StatusBadge } from "@/components/StatusBadge";
import { ImageGallery } from "@/components/ImageGallery";
import { AIButton } from "@/components/AIButton";

export const dynamic = "force-dynamic";

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getPublicListing(id);
  if (!listing) notFound();

  const alt = `${listing.make} ${listing.model} ${listing.year}`;
  const specRows: { label: string; value: string }[] = [
    { label: "Merek", value: listing.make },
    { label: "Model", value: listing.model },
    { label: "Tahun", value: String(listing.year) },
    { label: "Kilometer", value: formatKm(listing.mileageKm) },
    { label: "Transmisi", value: listing.transmission },
    { label: "Bahan bakar", value: listing.fuelType },
    { label: "Lokasi", value: listing.location },
  ];
  if (listing.plate) specRows.push({ label: "Plat nomor", value: listing.plate });
  if (listing.color) specRows.push({ label: "Warna", value: listing.color });
  if (listing.engineCc > 0) specRows.push({ label: "Kapasitas mesin", value: formatCc(listing.engineCc) });
  const bonusRows: { label: string; value: string }[] = [];
  if (listing.ownerCount > 0) {
    bonusRows.push({ label: "Pemilik ke", value: listing.ownerCount === 3 ? "3+" : String(listing.ownerCount) });
  }
  if (listing.taxYear > 0) {
    bonusRows.push({ label: "Pajak berlaku", value: formatTax(listing.taxMonth, listing.taxYear) });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-block rounded-md px-2 py-1 text-sm text-ink-muted hover:text-ink focus:outline-none focus:ring-2 focus:ring-ink"
        >
          ← Kembali ke daftar
        </Link>
        <AIButton listingId={listing.id} />
      </div>
      <article className="overflow-hidden rounded-md bg-white">
        <ImageGallery
          images={listing.images.map((img) => ({ url: img.url, alt }))}
        />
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
            <SpecTable rows={specRows} />
          </section>
          {bonusRows.length > 0 ? (
            <section>
              <h2 className="mb-2 font-display text-xl font-bold tracking-tight text-ink">
                Dokumen & Pajak
              </h2>
              <SpecTable rows={bonusRows} />
            </section>
          ) : null}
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
