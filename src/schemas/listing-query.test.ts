import { describe, expect, it } from "vitest";
import { listingQuerySchema } from "./listing-query";

describe("listingQuerySchema", () => {
  it("applies defaults to an empty query", () => {
    expect(listingQuerySchema.parse({})).toEqual({
      search: "",
      make: undefined,
      yearMin: undefined,
      yearMax: undefined,
      priceMin: undefined,
      priceMax: undefined,
      mileageMax: undefined,
      sort: "newest",
      page: 1,
    });
  });

  it("drops garbage params to defaults instead of failing", () => {
    const parsed = listingQuerySchema.parse({ page: "abc", sort: "haxx", yearMin: "xyz", mileageMax: [] });
    expect(parsed.page).toBe(1);
    expect(parsed.sort).toBe("newest");
    expect(parsed.yearMin).toBeUndefined();
    expect(parsed.mileageMax).toBeUndefined();
  });

  it("treats blank filter params as absent (?mileageMax= must not filter)", () => {
    const parsed = listingQuerySchema.parse({ mileageMax: "", priceMax: "  ", make: "" });
    expect(parsed.mileageMax).toBeUndefined();
    expect(parsed.priceMax).toBeUndefined();
    expect(parsed.make).toBeUndefined();
  });

  it("coerces valid numeric strings", () => {
    const parsed = listingQuerySchema.parse({ page: "3", priceMax: "200000000", yearMin: "2018" });
    expect(parsed.page).toBe(3);
    expect(parsed.priceMax).toBe(200_000_000);
    expect(parsed.yearMin).toBe(2018);
  });

  it("strips unknown params", () => {
    const parsed = listingQuerySchema.parse({ evil: "x", orderBy: "priceIdr" });
    expect(parsed).not.toHaveProperty("evil");
    expect(parsed).not.toHaveProperty("orderBy");
  });
});
