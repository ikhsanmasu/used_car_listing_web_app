import { getPublicListings, getPublicMakes } from "@/lib/listings";
import { listingQuerySchema, type ListingQuery } from "@/schemas/listing-query";
import { ListingCard } from "@/components/ListingCard";
import { EmptyState } from "@/components/EmptyState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";

export const dynamic = "force-dynamic";

type RawSearchParams = Record<string, string | string[] | undefined>;

function hasActiveFilters(query: ListingQuery): boolean {
  return (
    query.search !== "" ||
    query.make !== undefined ||
    query.yearMin !== undefined ||
    query.yearMax !== undefined ||
    query.priceMin !== undefined ||
    query.priceMax !== undefined ||
    query.mileageMax !== undefined ||
    query.sort !== "newest"
  );
}

// Pagination links preserve the current query; the `page` param itself is
// omitted for page 1 so filter changes (which drop `page`) and clean URLs
// coincide.
function buildPageHref(query: ListingQuery) {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.make) params.set("make", query.make);
  if (query.yearMin !== undefined) params.set("yearMin", String(query.yearMin));
  if (query.yearMax !== undefined) params.set("yearMax", String(query.yearMax));
  if (query.priceMin !== undefined) params.set("priceMin", String(query.priceMin));
  if (query.priceMax !== undefined) params.set("priceMax", String(query.priceMax));
  if (query.mileageMax !== undefined) params.set("mileageMax", String(query.mileageMax));
  if (query.sort !== "newest") params.set("sort", query.sort);
  return (page: number) => {
    const next = new URLSearchParams(params);
    if (page > 1) next.set("page", String(page));
    const qs = next.toString();
    return qs ? `/?${qs}` : "/";
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const query = listingQuerySchema.parse(await searchParams);
  const [{ items, total, page, totalPages }, makes] = await Promise.all([
    getPublicListings(query),
    getPublicMakes(),
  ]);

  return (
    <>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Mobil bekas pilihan</h1>
        <p className="text-xs text-slate-500">
          Menampilkan {items.length} dari {total} mobil
        </p>
      </div>
      <FilterBar makes={makes} current={query} />
      {items.length === 0 ? (
        hasActiveFilters(query) ? (
          <EmptyState
            title="Tidak ada mobil yang cocok dengan filter kamu."
            body="Coba longgarkan filter atau reset pencarian."
            actionHref="/"
            actionLabel="Reset pencarian"
          />
        ) : (
          <EmptyState
            title="Belum ada mobil yang dijual saat ini."
            body="Silakan kembali lagi nanti — stok diperbarui setiap hari."
          />
        )
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {items.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} buildHref={buildPageHref(query)} />
    </>
  );
}
