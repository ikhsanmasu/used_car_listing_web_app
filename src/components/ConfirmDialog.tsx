"use client";

import { useState } from "react";
import { Button } from "./Button";

export function ConfirmDialog({
  triggerLabel,
  title,
  body,
  confirmLabel,
  action,
}: {
  triggerLabel: string;
  title: string;
  body: string;
  confirmLabel: string;
  action: (formData: FormData) => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="danger" onClick={() => setOpen(true)}>
        {triggerLabel}
      </Button>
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
