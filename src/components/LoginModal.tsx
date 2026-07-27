"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/admin/actions";
import { Button } from "@/components/Button";
import { FormField, inputClasses } from "@/components/FormField";

const initialState: LoginState = {};

export function LoginModal({
  open,
  onClose,
  forced,
}: {
  open: boolean;
  onClose?: () => void;
  forced?: boolean;
}) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onClick={forced ? undefined : onClose}>
      <div
        className="w-full max-w-sm space-y-4 rounded-md bg-white p-6 shadow-[0_8px_24px_rgba(16,19,18,0.10)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold tracking-tight text-ink">Masuk Admin</h2>
          {!forced && onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1 text-ink-muted hover:text-ink focus:outline-none focus:ring-2 focus:ring-ink"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          ) : null}
        </div>

        <form action={formAction} className="space-y-4">
          {state.error ? (
            <p role="alert" className="rounded-md bg-sold-bg p-3 text-sm text-sold-ink">
              {state.error}
            </p>
          ) : null}
          <FormField label="Password" name="password">
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className={inputClasses}
            />
          </FormField>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Memeriksa…" : "Masuk"}
          </Button>
        </form>

        <p className="text-center text-xs text-ink-muted">
          Belum punya akses? Hubungi admin server untuk didaftarkan.
        </p>
      </div>
    </div>
  );
}
