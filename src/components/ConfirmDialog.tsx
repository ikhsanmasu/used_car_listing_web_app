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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div
            role="alertdialog"
            aria-label={title}
            className="w-full max-w-sm space-y-4 rounded-lg bg-white p-6 shadow-sm"
          >
            <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
            <p className="text-sm text-slate-600 sm:text-base">{body}</p>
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
