import Link from "next/link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link
            href="/"
            className="rounded-md px-2 py-1 text-base font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            MobilBekas.id
          </Link>
          <Link
            href="/admin"
            className="rounded-md px-2 py-1 text-sm text-slate-600 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Admin
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">{children}</main>
    </>
  );
}
