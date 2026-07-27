import Link from "next/link";
import { ListingForm } from "../../listing-form";

export default function NewListingPage() {
  return (
    <div className="max-w-xl space-y-6">
      <Link
        href="/admin"
        className="inline-block rounded-md px-2 py-1 text-sm text-steel hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
      >
        ← Kembali
      </Link>
      <h1 className="font-display text-3xl font-semibold italic text-ink">
        Tambah Listing
      </h1>
      <div className="rounded-md bg-paper p-6">
        <ListingForm />
      </div>
    </div>
  );
}
