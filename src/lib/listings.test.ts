import { describe, expect, it } from "vitest";
import { ListingStatus } from "@prisma/client";
import { buildPublicWhere, canTransition } from "./listings";
import { listingQuerySchema } from "@/schemas/listing-query";

describe("canTransition", () => {
  const statuses: ListingStatus[] = ["DRAFT", "PUBLISHED", "SOLD"];
  const allowed = new Set(["DRAFT>PUBLISHED", "PUBLISHED>SOLD", "PUBLISHED>DRAFT"]);

  it("matches the SPEC §3 matrix exactly (all 9 pairs)", () => {
    for (const from of statuses) {
      for (const to of statuses) {
        expect(canTransition(from, to), `${from} -> ${to}`).toBe(allowed.has(`${from}>${to}`));
      }
    }
  });
});

describe("buildPublicWhere", () => {
  const parse = (input: Record<string, unknown>) => listingQuerySchema.parse(input);

  it("always restricts to PUBLISHED, even with no other input", () => {
    const where = buildPublicWhere(parse({}));
    expect(where.AND).toContainEqual({ status: "PUBLISHED" });
  });

  it("splits multi-term search into per-term make/model OR groups (ANDed)", () => {
    const where = buildPublicWhere(parse({ search: "toyota avanza" }));
    expect(where.AND).toContainEqual({
      OR: [{ make: { contains: "toyota" } }, { model: { contains: "toyota" } }],
    });
    expect(where.AND).toContainEqual({
      OR: [{ make: { contains: "avanza" } }, { model: { contains: "avanza" } }],
    });
  });

  it("maps every filter to its range condition", () => {
    const where = buildPublicWhere(
      parse({ make: "Honda", yearMin: "2018", yearMax: "2021", priceMin: "100000000", priceMax: "300000000", mileageMax: "80000" })
    );
    expect(where.AND).toContainEqual({ make: "Honda" });
    expect(where.AND).toContainEqual({ year: { gte: 2018 } });
    expect(where.AND).toContainEqual({ year: { lte: 2021 } });
    expect(where.AND).toContainEqual({ priceIdr: { gte: 100_000_000 } });
    expect(where.AND).toContainEqual({ priceIdr: { lte: 300_000_000 } });
    expect(where.AND).toContainEqual({ mileageKm: { lte: 80_000 } });
  });
});
