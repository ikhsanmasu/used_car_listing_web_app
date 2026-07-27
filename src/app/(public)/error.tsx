"use client";

import { Button } from "@/components/Button";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="space-y-4 rounded-md bg-white p-8 text-center">
      <h2 className="font-display text-xl font-bold tracking-tight text-ink">
        Gagal memuat daftar mobil.
      </h2>
      <p className="text-sm text-ink-muted sm:text-base">
        Periksa koneksi lalu coba lagi.
      </p>
      <Button onClick={reset}>Muat ulang</Button>
    </div>
  );
}
