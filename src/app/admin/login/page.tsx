import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <main className="mx-auto max-w-sm px-4 pt-24">
      <div className="space-y-4 rounded-md bg-white p-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">
          Masuk Admin
        </h1>
        <LoginForm />
      </div>
    </main>
  );
}
