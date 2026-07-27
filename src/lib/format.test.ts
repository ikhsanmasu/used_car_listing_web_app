import { describe, expect, it } from "vitest";
import { formatIdr, formatKm } from "./format";

describe("formatIdr", () => {
  it("formats as rupiah with dot thousands and no decimals", () => {
    // NB: Intl inserts a non-breaking space after "Rp" — assert parts, not exact string.
    const formatted = formatIdr(155_000_000);
    expect(formatted).toMatch(/Rp/);
    expect(formatted).toContain("155.000.000");
    expect(formatted).not.toContain(",");
  });
});

describe("formatKm", () => {
  it("formats with dot thousands and km suffix", () => {
    expect(formatKm(45_000)).toBe("45.000 km");
    expect(formatKm(0)).toBe("0 km");
  });
});
