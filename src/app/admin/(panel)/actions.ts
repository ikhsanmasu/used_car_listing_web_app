"use server";

import { redirect } from "next/navigation";
import { ListingStatus } from "@prisma/client";
import { writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { canTransition } from "@/lib/listings";
import { listingFormSchema } from "@/schemas/listing-form";

export type FormState = {
  error?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
};

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "listings");
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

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

/** Remove uploaded image files from disk. */
async function removeFiles(urls: string[]) {
  for (const url of urls) {
    try {
      const filePath = path.join(process.cwd(), "public", url);
      await unlink(filePath);
    } catch {
      // file already gone — ok
    }
  }
}

/* Extract text-only fields from FormData (skip File entries) so Zod can parse them. */
function extractTextFields(formData: FormData): Record<string, string> {
  const entries: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string") entries[key] = value;
  }
  return entries;
}

async function saveImages(files: File[]): Promise<string[]> {
  const urls: string[] = [];
  // Ensure upload directory exists (fs.mkdir is sync for simplicity at boot-time;
  // the directory is created during seed/setup, but we guard here too).
  const { mkdir } = await import("node:fs/promises");
  await mkdir(UPLOAD_DIR, { recursive: true });

  for (const file of files) {
    if (file.size === 0) continue;
    if (file.size > MAX_FILE_SIZE) throw new Error(`File "${file.name}" melebihi batas 5MB.`);
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error(`File "${file.name}" bukan gambar yang didukung (JPEG, PNG, WebP).`);
    }
    const ext = path.extname(file.name) || ".jpg";
    const filename = `${crypto.randomUUID()}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(UPLOAD_DIR, filename), buffer);
    urls.push(`/uploads/listings/${filename}`);
  }
  return urls;
}

export async function createListingAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { error: "Sesi berakhir. Silakan login ulang." };

  const parsed = listingFormSchema.safeParse(extractTextFields(formData));
  if (!parsed.success) return toFieldErrors(parsed.error.issues);

  let imageUrls: string[] = [];
  try {
    const files = formData.getAll("images").filter((v): v is File => v instanceof File && v.size > 0);
    imageUrls = await saveImages(files);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Gagal menyimpan gambar." };
  }

  const listing = await db.listing.create({ data: { ...parsed.data, status: "DRAFT" } });

  if (imageUrls.length > 0) {
    await db.listingImage.createMany({
      data: imageUrls.map((url, index) => ({
        listingId: listing.id,
        url,
        order: index,
      })),
    });
  }

  redirect("/admin");
}

export async function updateListingAction(
  id: string,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  if (!(await isAdmin())) return { error: "Sesi berakhir. Silakan login ulang." };

  const parsed = listingFormSchema.safeParse(extractTextFields(formData));
  if (!parsed.success) return toFieldErrors(parsed.error.issues);

  const result = await db.listing.updateMany({ where: { id }, data: parsed.data });
  if (result.count === 0) return { error: "Listing tidak ditemukan — mungkin sudah dihapus." };

  // Handle image deletions — remove files from disk + DB
  const removeIds = formData.getAll("removeImageIds").filter((v): v is string => typeof v === "string");
  if (removeIds.length > 0) {
    const removed = await db.listingImage.findMany({
      where: { id: { in: removeIds }, listingId: id },
      select: { url: true },
    });
    await db.listingImage.deleteMany({ where: { id: { in: removeIds }, listingId: id } });
    await removeFiles(removed.map((img) => img.url));
  }

  // Handle new image uploads
  try {
    const files = formData.getAll("images").filter((v): v is File => v instanceof File && v.size > 0);
    if (files.length > 0) {
      const imageUrls = await saveImages(files);
      // Determine next order index from remaining images
      const currentCount = await db.listingImage.count({ where: { listingId: id } });
      await db.listingImage.createMany({
        data: imageUrls.map((url, index) => ({
          listingId: id,
          url,
          order: currentCount + index,
        })),
      });
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Gagal menyimpan gambar." };
  }

  redirect("/admin");
}

export async function deleteListingAction(id: string): Promise<void> {
  if (!(await isAdmin())) fail("Sesi berakhir. Silakan login ulang.");
  // Fetch images before cascade delete so we can remove the files
  const images = await db.listingImage.findMany({ where: { listingId: id }, select: { url: true } });
  const result = await db.listing.deleteMany({ where: { id } });
  if (result.count === 0) fail("Listing tidak ditemukan — mungkin sudah dihapus.");
  await removeFiles(images.map((img) => img.url));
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
