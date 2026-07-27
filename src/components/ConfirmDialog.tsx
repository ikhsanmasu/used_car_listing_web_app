"use client";

import { type ReactNode, useState } from "react";
import { Button } from "./Button";

export function ConfirmDialog({
  triggerLabel,
  title,
  body,
  confirmLabel,
  action,
}: {
  triggerLabel: ReactNode;
  title: string;
  body: string;
  confirmLabel: string;
  action: (formData: FormData) => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        title={title}
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center rounded-md p-1.5 text-sold-ink hover:bg-sold-bg focus:outline-none focus:ring-2 focus:ring-ink"
      >
        {triggerLabel}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div
            role="alertdialog"
            aria-label={title}
            className="w-full max-w-sm space-y-4 rounded-md bg-white p-6 shadow-[0_8px_24px_rgba(16,19,18,0.10)]"
          >
            <h2 className="font-display text-xl font-bold tracking-tight text-ink">{title}</h2>
            <p className="text-sm text-ink-muted sm:text-base">{body}</p>
            <div className="flex justify-end gap-4">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                Batal
              </Button>
              <form action={action}>
                <Button type="submit" variant="danger">
                  {confirmLabel}
                </Button>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
