import { Prisma, ListingStatus } from "@prisma/client";
import { db } from "./db";
import type { ListingQuery, SortOption } from "@/schemas/listing-query";

const ALLOWED_TRANSITIONS: Record<ListingStatus, readonly ListingStatus[]> = {
  DRAFT: ["PUBLISHED"],
  PUBLISHED: ["SOLD", "DRAFT"],
  SOLD: [],
};

export function canTransition(from: ListingStatus, to: ListingStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

const PUBLIC_SORTS = {
  newest: { createdAt: "desc" },
  "price-asc": { priceIdr: "asc" },
  "price-desc": { priceIdr: "desc" },
  "mileage-asc": { mileageKm: "asc" },
  "year-desc": { year: "desc" },
} as const satisfies Record<SortOption, Prisma.ListingOrderByWithRelationInput>;

const PUBLIC_PAGE_SIZE = 12;

export function buildPublicWhere(query: ListingQuery): Prisma.ListingWhereInput {
  const and: Prisma.ListingWhereInput[] = [{ status: "PUBLISHED" }];
  for (const term of query.search.split(/\s+/).filter(Boolean)) {
    and.push({ OR: [{ make: { contains: term } }, { model: { contains: term } }] });
  }
  if (query.make) and.push({ make: query.make });
  if (query.yearMin !== undefined) and.push({ year: { gte: query.yearMin } });
  if (query.yearMax !== undefined) and.push({ year: { lte: query.yearMax } });
  if (query.priceMin !== undefined) and.push({ priceIdr: { gte: query.priceMin } });
  if (query.priceMax !== undefined) and.push({ priceIdr: { lte: query.priceMax } });
  if (query.mileageMax !== undefined) and.push({ mileageKm: { lte: query.mileageMax } });
  return { AND: and };
}

const imagesInclude = { images: { orderBy: { order: "asc" as const } } } as const;

export async function getPublicListings(query: ListingQuery) {
  const where = buildPublicWhere(query);
  const total = await db.listing.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / PUBLIC_PAGE_SIZE));
  const page = Math.min(query.page, totalPages);
  const items = await db.listing.findMany({
    where,
    orderBy: PUBLIC_SORTS[query.sort],
    skip: (page - 1) * PUBLIC_PAGE_SIZE,
    take: PUBLIC_PAGE_SIZE,
    include: imagesInclude,
  });
  return { items, total, page, totalPages };
}

export async function getPublicListing(id: string) {
  const listing = await db.listing.findUnique({ where: { id }, include: imagesInclude });
  if (!listing || listing.status === "DRAFT") return null;
  return listing;
}

export async function getPublicMakes(): Promise<string[]> {
  const rows = await db.listing.findMany({
    where: { status: "PUBLISHED" },
    select: { make: true },
    distinct: ["make"],
    orderBy: { make: "asc" },
  });
  return rows.map((row) => row.make);
}

export async function getAdminListings() {
  return db.listing.findMany({
    orderBy: { updatedAt: "desc" },
    include: imagesInclude,
  });
}
