import Link from "next/link";
import { buttonClasses } from "@/components/Button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl py-8">
      <div className="space-y-4 rounded-md bg-white p-8 text-center">
        <h2 className="font-display text-xl font-bold tracking-tight text-ink">
          Listing tidak ditemukan atau belum dipublikasikan.
        </h2>
        <p className="text-sm text-ink-muted sm:text-base">
          Mungkin listing sudah dihapus atau memang belum tayang.
        </p>
        <Link href="/" className={buttonClasses("primary")}>
          ← Kembali ke daftar
        </Link>
      </div>
    </div>
  );
}
