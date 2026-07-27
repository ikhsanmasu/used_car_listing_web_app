"use client";

import { Button } from "@/components/Button";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Gagal memuat halaman.</h2>
      <p className="text-sm text-slate-600 sm:text-base">
        Terjadi kesalahan tak terduga. Coba muat ulang halaman.
      </p>
      <Button onClick={reset}>Muat ulang</Button>
    </div>
  );
}
