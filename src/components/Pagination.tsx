import Link from "next/link";
import { buttonClasses } from "./Button";

export function Pagination({
  page,
  totalPages,
  buildHref,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const disabled = `${buttonClasses("secondary")} pointer-events-none text-slate-400`;

  return (
    <nav className="flex items-center justify-between gap-4" aria-label="Navigasi halaman">
      {page > 1 ? (
        <Link href={buildHref(page - 1)} className={buttonClasses("secondary")}>
          ← Sebelumnya
        </Link>
      ) : (
        <span className={disabled}>← Sebelumnya</span>
      )}
      <span className="text-xs text-slate-500">
        Halaman {page} dari {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={buildHref(page + 1)} className={buttonClasses("secondary")}>
          Berikutnya →
        </Link>
      ) : (
        <span className={disabled}>Berikutnya →</span>
      )}
    </nav>
  );
}
