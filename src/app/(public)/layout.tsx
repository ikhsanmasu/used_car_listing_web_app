import Link from "next/link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-hairline bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link
            href="/"
            className="rounded-md px-2 py-1 font-display text-base font-bold tracking-tight text-ink focus:outline-none focus:ring-2 focus:ring-ink"
          >
            MobilBekas.id
          </Link>
          <Link
            href="/admin"
            className="rounded-md px-2 py-1 text-sm text-ink-muted hover:text-ink focus:outline-none focus:ring-2 focus:ring-ink"
          >
            Admin
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">{children}</main>
    </>
  );
}
