import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ListingForm } from "../../../listing-form";

export const dynamic = "force-dynamic";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await db.listing.findUnique({
    where: { id },
    include: { images: { orderBy: { order: "asc" } } },
  });
  if (!listing) notFound();

  return (
    <div className="max-w-xl space-y-6">
      <Link
        href="/admin"
        className="inline-block rounded-md px-2 py-1 text-sm text-steel hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
      >
        ← Kembali
      </Link>
      <h1 className="font-display text-3xl font-semibold italic text-ink">Ubah Listing</h1>
      <div className="rounded-md bg-paper p-6">
        <ListingForm listing={listing} />
      </div>
    </div>
  );
}
