import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "./env";

export const COOKIE_NAME = "admin_session";
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function sign(payload: string): string {
  return createHmac("sha256", env.ADMIN_PASSWORD).update(payload).digest("hex");
}

export function createSessionToken(now: number = Date.now()): string {
  const exp = String(now + SESSION_TTL_MS);
  return `${exp}.${sign(exp)}`;
}

export function verifySessionToken(token: string | undefined, now: number = Date.now()): boolean {
  if (!token) return false;
  const separator = token.indexOf(".");
  if (separator <= 0) return false;
  const exp = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const received = Buffer.from(signature);
  const reference = Buffer.from(sign(exp));
  if (received.length !== reference.length || !timingSafeEqual(received, reference)) return false;
  const expMs = Number(exp);
  return Number.isFinite(expMs) && expMs > now;
}

export function verifyPassword(candidate: string): boolean {
  const received = Buffer.from(candidate);
  const reference = Buffer.from(env.ADMIN_PASSWORD);
  return received.length === reference.length && timingSafeEqual(received, reference);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(COOKIE_NAME)?.value);
}

// Layout guard. Server actions must NOT rely on redirects — they call
// isAdmin() and return a typed error instead (defense in depth, SPEC §5).
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}
