import { describe, expect, it } from "vitest";
import { loadEnv } from "./env";

describe("loadEnv", () => {
  it("returns parsed env when valid, NODE_ENV defaults to development", () => {
    const parsed = loadEnv({ DATABASE_URL: "file:./x.db", ADMIN_PASSWORD: "secret" });
    expect(parsed.ADMIN_PASSWORD).toBe("secret");
    expect(parsed.NODE_ENV).toBe("development");
  });

  it("throws naming every offending variable", () => {
    expect(() => loadEnv({ DATABASE_URL: "", ADMIN_PASSWORD: "" })).toThrow(/DATABASE_URL/);
    expect(() => loadEnv({ DATABASE_URL: "", ADMIN_PASSWORD: "" })).toThrow(/ADMIN_PASSWORD/);
  });

  it("rejects an unknown NODE_ENV", () => {
    expect(() =>
      loadEnv({ DATABASE_URL: "file:./x.db", ADMIN_PASSWORD: "x", NODE_ENV: "staging" })
    ).toThrow(/NODE_ENV/);
  });
});
