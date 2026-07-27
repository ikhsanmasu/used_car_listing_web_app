import { describe, expect, it } from "vitest";
import { listingFormSchema } from "./listing-form";

const valid = {
  make: "Toyota",
  model: "Avanza 1.3 G MT",
  year: "2019",
  mileageKm: "45000",
  priceIdr: "155000000",
  description: "Kondisi istimewa, servis rutin.",
  imageUrl: "",
  transmission: "Manual",
  fuelType: "Bensin",
  location: "Jakarta Selatan",
};

describe("listingFormSchema", () => {
  it("accepts a valid payload and coerces numeric strings", () => {
    const parsed = listingFormSchema.parse(valid);
    expect(parsed.year).toBe(2019);
    expect(parsed.mileageKm).toBe(45_000);
    expect(parsed.priceIdr).toBe(155_000_000);
    expect(parsed.imageUrl).toBeUndefined();
  });

  it("trims and rejects blank required strings", () => {
    expect(listingFormSchema.safeParse({ ...valid, make: "   " }).success).toBe(false);
  });

  it("enforces year bounds (1990 .. currentYear+1)", () => {
    const nextYear = new Date().getFullYear() + 1;
    expect(listingFormSchema.safeParse({ ...valid, year: "1989" }).success).toBe(false);
    expect(listingFormSchema.safeParse({ ...valid, year: "1990" }).success).toBe(true);
    expect(listingFormSchema.safeParse({ ...valid, year: String(nextYear) }).success).toBe(true);
    expect(listingFormSchema.safeParse({ ...valid, year: String(nextYear + 1) }).success).toBe(false);
  });

  it("enforces the price cap below the Int32 ceiling", () => {
    expect(listingFormSchema.safeParse({ ...valid, priceIdr: "999999" }).success).toBe(false);
    expect(listingFormSchema.safeParse({ ...valid, priceIdr: "2000000000" }).success).toBe(true);
    expect(listingFormSchema.safeParse({ ...valid, priceIdr: "2500000000" }).success).toBe(false);
  });

  it("rejects negative and absurd mileage", () => {
    expect(listingFormSchema.safeParse({ ...valid, mileageKm: "-1" }).success).toBe(false);
    expect(listingFormSchema.safeParse({ ...valid, mileageKm: "2000001" }).success).toBe(false);
  });

  it("accepts http(s) and root-relative image URLs, rejects the rest", () => {
    expect(listingFormSchema.safeParse({ ...valid, imageUrl: "https://example.com/a.jpg" }).success).toBe(true);
    expect(listingFormSchema.safeParse({ ...valid, imageUrl: "/images/cars/a.svg" }).success).toBe(true);
    expect(listingFormSchema.safeParse({ ...valid, imageUrl: "ftp://example.com/a.jpg" }).success).toBe(false);
    expect(listingFormSchema.safeParse({ ...valid, imageUrl: "example.com/a.jpg" }).success).toBe(false);
  });

  it("rejects out-of-enum transmission/fuelType and blank location", () => {
    expect(listingFormSchema.safeParse({ ...valid, transmission: "Triptonic" }).success).toBe(false);
    expect(listingFormSchema.safeParse({ ...valid, fuelType: "Avtur" }).success).toBe(false);
    expect(listingFormSchema.safeParse({ ...valid, location: "   " }).success).toBe(false);
  });
});
