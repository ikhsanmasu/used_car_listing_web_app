import { describe, expect, it } from "vitest";
import { createSessionToken, verifyPassword, verifySessionToken } from "./auth";

describe("session token", () => {
  const now = 1_800_000_000_000;

  it("roundtrips a freshly created token", () => {
    expect(verifySessionToken(createSessionToken(now), now)).toBe(true);
  });

  it("rejects a tampered signature", () => {
    const token = createSessionToken(now);
    expect(verifySessionToken(`${token.slice(0, -2)}00`, now)).toBe(false);
  });

  it("rejects a forged payload with an unknown signature", () => {
    expect(verifySessionToken("9999999999999.deadbeef", now)).toBe(false);
  });

  it("rejects an expired token", () => {
    const token = createSessionToken(now);
    expect(verifySessionToken(token, now + 9 * 60 * 60 * 1000)).toBe(false);
  });

  it("rejects malformed tokens", () => {
    expect(verifySessionToken(undefined, now)).toBe(false);
    expect(verifySessionToken("", now)).toBe(false);
    expect(verifySessionToken("no-separator", now)).toBe(false);
    expect(verifySessionToken(".sigonly", now)).toBe(false);
  });
});

describe("verifyPassword", () => {
  it("accepts the env password, rejects anything else", () => {
    expect(verifyPassword("test-password")).toBe(true);
    expect(verifyPassword("wrong")).toBe(false);
    expect(verifyPassword("")).toBe(false);
  });
});
