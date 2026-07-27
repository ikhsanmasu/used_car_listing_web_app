import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { logoutAction } from "../actions";
import { Button } from "@/components/Button";
import { LoginModal } from "@/components/LoginModal";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const authed = await isAdmin();

  if (!authed) {
    return (
      <>
        <header className="border-b border-border bg-surface">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <span className="rounded-md px-2 py-1 font-display font-semibold italic text-ink">
              MobilBekas.id — Admin
            </span>
            <Link
              href="/"
              className="rounded-md px-2 py-1 text-xs text-steel uppercase tracking-wider hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
            >
              Lihat Situs
            </Link>
          </div>
        </header>
        <LoginModal open forced />
      </>
    );
  }

  return (
    <>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link
            href="/admin"
            className="rounded-md px-2 py-1 font-display font-semibold italic text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
          >
            MobilBekas.id — Admin
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="rounded-md px-2 py-1 text-xs text-steel uppercase tracking-wider hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
            >
              Lihat Situs
            </Link>
            <form action={logoutAction}>
              <Button type="submit" variant="secondary">
                Keluar
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">{children}</main>
    </>
  );
}
