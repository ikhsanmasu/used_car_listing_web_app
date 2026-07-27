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
        className="inline-flex items-center justify-center rounded-md p-1.5 text-clay hover:bg-clay-light focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
      >
        {triggerLabel}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4">
          <div
            role="alertdialog"
            aria-label={title}
            className="w-full max-w-sm space-y-4 rounded-md bg-paper p-6 shadow-[0_2px_16px_rgba(28,26,24,0.12)]"
          >
            <h2 className="font-display text-xl font-semibold text-ink">{title}</h2>
            <p className="text-sm text-ink-muted">{body}</p>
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
