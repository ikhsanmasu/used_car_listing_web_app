import Link from "next/link";
import { ListingForm } from "../../listing-form";

export default function NewListingPage() {
  return (
    <div className="max-w-xl space-y-6">
      <Link
        href="/admin"
        className="inline-block rounded-md px-2 py-1 text-sm text-slate-600 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        ← Kembali
      </Link>
      <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Tambah Listing</h1>
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <ListingForm />
      </div>
    </div>
  );
}
