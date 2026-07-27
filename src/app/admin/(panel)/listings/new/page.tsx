import Link from "next/link";
import { ListingForm } from "../../listing-form";

export default function NewListingPage() {
  return (
    <div className="max-w-xl space-y-6">
      <Link
        href="/admin"
        className="inline-block rounded-md px-2 py-1 text-sm text-ink-muted hover:text-ink focus:outline-none focus:ring-2 focus:ring-ink"
      >
        ← Kembali
      </Link>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">
        Tambah Listing
      </h1>
      <div className="rounded-md bg-white p-6">
        <ListingForm />
      </div>
    </div>
  );
}
