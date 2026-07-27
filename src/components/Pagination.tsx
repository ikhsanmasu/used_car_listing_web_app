import Link from "next/link";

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

  return (
    <nav className="flex items-center justify-between gap-4" aria-label="Navigasi halaman">
      {page > 1 ? (
        <Link href={buildHref(page - 1)} className="text-sm text-steel underline hover:text-ink">
          ← Sebelumnya
        </Link>
      ) : (
        <span className="text-sm text-ink-muted">← Sebelumnya</span>
      )}
      <span className="text-xs text-steel">
        Halaman {page} dari {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={buildHref(page + 1)} className="text-sm text-steel underline hover:text-ink">
          Berikutnya →
        </Link>
      ) : (
        <span className="text-sm text-ink-muted">Berikutnya →</span>
      )}
    </nav>
  );
}
