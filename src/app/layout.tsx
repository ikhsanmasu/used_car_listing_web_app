import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MobilBekas.id — Jual Beli Mobil Bekas Terpercaya",
  description: "Cari mobil bekas berkualitas dengan harga transparan dan riwayat jelas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
