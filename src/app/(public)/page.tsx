import { getPublicListings } from "@/lib/listings";
import { listingQuerySchema } from "@/schemas/listing-query";
import { ListingCard } from "@/components/ListingCard";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { items, total } = await getPublicListings(listingQuerySchema.parse({}));

  return (
    <>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Mobil bekas pilihan</h1>
        <p className="text-xs text-slate-500">Menampilkan {items.length} dari {total} mobil</p>
      </div>
      {items.length === 0 ? (
        <EmptyState
          title="Belum ada mobil yang dijual saat ini."
          body="Silakan kembali lagi nanti — stok diperbarui setiap hari."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {items.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </>
  );
}
