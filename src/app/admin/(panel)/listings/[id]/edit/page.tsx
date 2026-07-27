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
  const listing = await db.listing.findUnique({ where: { id } });
  if (!listing) notFound();

  return (
    <div className="max-w-xl space-y-6">
      <Link
        href="/admin"
        className="inline-block rounded-md px-2 py-1 text-sm text-slate-600 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        ← Kembali
      </Link>
      <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Ubah Listing</h1>
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <ListingForm listing={listing} />
      </div>
    </div>
  );
}
