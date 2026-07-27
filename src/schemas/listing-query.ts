import { z } from "zod";

export const SORT_OPTIONS = ["newest", "price-asc", "price-desc", "mileage-asc", "year-desc"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

// Blank strings (e.g. `?mileageMax=`) and non-strings become undefined so an
// empty param never becomes a real filter value; unparseable numbers fall
// back to undefined via catch.
const optionalInt = (min: number, max: number) =>
  z.preprocess(
    (value) => {
      if (typeof value === "number") return value;
      if (typeof value === "string" && value.trim() !== "") return value;
      return undefined;
    },
    z.coerce.number().int().min(min).max(max).optional().catch(undefined)
  );

export const listingQuerySchema = z.object({
  search: z.string().trim().max(100).default("").catch(""),
  make: z.preprocess(
    (value) => (typeof value === "string" && value.trim() !== "" ? value.trim() : undefined),
    z.string().max(50).optional()
  ),
  yearMin: optionalInt(1990, 2100),
  yearMax: optionalInt(1990, 2100),
  priceMin: optionalInt(0, 2_000_000_000),
  priceMax: optionalInt(0, 2_000_000_000),
  mileageMax: optionalInt(0, 2_000_000),
  sort: z.enum(SORT_OPTIONS).default("newest").catch("newest"),
  page: z.coerce.number().int().min(1).default(1).catch(1),
});

export type ListingQuery = z.infer<typeof listingQuerySchema>;
