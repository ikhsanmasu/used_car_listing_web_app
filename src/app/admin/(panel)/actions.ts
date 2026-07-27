"use server";

import { redirect } from "next/navigation";
import { ListingStatus } from "@prisma/client";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { canTransition } from "@/lib/listings";
import { listingFormSchema } from "@/schemas/listing-form";

export type FormState = {
  error?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
};

function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]): FormState {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return { fieldErrors };
}

function fail(message: string): never {
  redirect(`/admin?error=${encodeURIComponent(message)}`);
}

export async function createListingAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { error: "Sesi berakhir. Silakan login ulang." };
  const parsed = listingFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return toFieldErrors(parsed.error.issues);
  await db.listing.create({ data: { ...parsed.data, status: "DRAFT" } });
  redirect("/admin");
}

export async function updateListingAction(
  id: string,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  if (!(await isAdmin())) return { error: "Sesi berakhir. Silakan login ulang." };
  const parsed = listingFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return toFieldErrors(parsed.error.issues);
  const result = await db.listing.updateMany({ where: { id }, data: parsed.data });
  if (result.count === 0) return { error: "Listing tidak ditemukan — mungkin sudah dihapus." };
  redirect("/admin");
}

export async function deleteListingAction(id: string): Promise<void> {
  if (!(await isAdmin())) fail("Sesi berakhir. Silakan login ulang.");
  const result = await db.listing.deleteMany({ where: { id } });
  if (result.count === 0) fail("Listing tidak ditemukan — mungkin sudah dihapus.");
  redirect("/admin");
}

const STATUS_VALUES = Object.values(ListingStatus) as string[];

export async function transitionListingAction(id: string, to: ListingStatus): Promise<void> {
  if (!(await isAdmin())) fail("Sesi berakhir. Silakan login ulang.");
  if (!STATUS_VALUES.includes(to)) fail("Status tujuan tidak valid.");
  const listing = await db.listing.findUnique({ where: { id }, select: { status: true } });
  if (!listing) fail("Listing tidak ditemukan — mungkin sudah dihapus.");
  if (!canTransition(listing.status, to)) {
    fail(`Transisi ${listing.status} → ${to} tidak diizinkan.`);
  }
  // Conditional update: the row must still be in the expected state, so a
  // concurrent change loses instead of silently corrupting the lifecycle.
  const result = await db.listing.updateMany({
    where: { id, status: listing.status },
    data: { status: to },
  });
  if (result.count === 0) fail("Status listing baru saja berubah. Muat ulang halaman.");
  redirect("/admin");
}
