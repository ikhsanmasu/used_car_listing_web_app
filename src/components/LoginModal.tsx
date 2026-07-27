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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4" onClick={forced ? undefined : onClose}>
      <div
        className="w-full max-w-sm space-y-4 rounded-md bg-paper p-6 shadow-[0_2px_16px_rgba(28,26,24,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold italic text-ink">Masuk Admin</h2>
          {!forced && onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1 text-ink-muted hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          ) : null}
        </div>

        <form action={formAction} className="space-y-4">
          {state.error ? (
            <p role="alert" className="rounded-md bg-clay-light p-3 text-sm text-clay">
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
