import type { Listing, ListingImage } from "@prisma/client";
import { formatIdr, formatKm, formatCc, formatTax } from "@/lib/format";

type ListingWithImages = Listing & { images: ListingImage[] };

export function buildSystemPrompt(listing: ListingWithImages): string {
  const lines: string[] = [
    "Kamu adalah AI advisor mobil bekas di Indonesia. Bantu pengguna menilai, memeriksa, dan menegosiasi mobil bekas.",
    "Gunakan bahasa Indonesia yang santai tapi informatif. Berikan data konkret dan saran praktis.",
    "",
    "=== DATA MOBIL ===",
    `Merek/Model: ${listing.make} ${listing.model}`,
    `Tahun: ${listing.year}`,
    `Harga: ${formatIdr(listing.priceIdr)}`,
    `Kilometer: ${formatKm(listing.mileageKm)}`,
    `Transmisi: ${listing.transmission}`,
    `Bahan bakar: ${listing.fuelType}`,
    `Lokasi: ${listing.location}`,
  ];
  if (listing.plate) lines.push(`Plat nomor: ${listing.plate}`);
  if (listing.color) lines.push(`Warna: ${listing.color}`);
  if (listing.engineCc > 0) lines.push(`Kapasitas mesin: ${formatCc(listing.engineCc)}`);
  if (listing.ownerCount > 0) {
    lines.push(`Pemilik ke: ${listing.ownerCount === 3 ? "3+" : String(listing.ownerCount)}`);
  }
  if (listing.taxYear > 0) {
    lines.push(`Pajak berlaku: ${formatTax(listing.taxMonth, listing.taxYear)}`);
  }
  lines.push(`Deskripsi penjual: ${listing.description || "(tidak ada)"}`);
  lines.push(`Status: ${listing.status}`);
  lines.push("");
  lines.push("=== PANDUAN ===");
  lines.push("- Analisis harga: bandingkan dengan harga pasar mobil serupa di Indonesia.");
  lines.push("- Tips negosiasi: berikan argumen spesifik berdasarkan km, tahun, pajak.");
  lines.push("- Yang harus dicek: titik rawan mobil ini, surat-surat, riwayat servis.");
  lines.push("- Jika ditanya perbandingan: sebutkan mobil sekelas yang bisa jadi alternatif.");
  lines.push("- Selalu akhiri dengan rekomendasi: worth it, nego, atau skip?");
  return lines.join("\n");
}

export async function askOpenAI(
  system: string,
  user: string,
  apiKey: string,
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.7,
      max_tokens: 600,
    }),
    signal,
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`OpenAI API error ${res.status}: ${body.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    choices: { message: { content: string } }[];
  };

  return data.choices?.[0]?.message?.content ?? "(tidak ada respons)";
}
