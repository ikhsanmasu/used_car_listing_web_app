import Link from "next/link";
import { buttonClasses } from "@/components/Button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl py-8">
      <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">
          Listing tidak ditemukan atau belum dipublikasikan.
        </h2>
        <p className="text-sm text-slate-600 sm:text-base">
          Mungkin listing sudah dihapus atau memang belum tayang.
        </p>
        <Link href="/" className={buttonClasses("primary")}>
          ← Kembali ke daftar
        </Link>
      </div>
    </div>
  );
}
