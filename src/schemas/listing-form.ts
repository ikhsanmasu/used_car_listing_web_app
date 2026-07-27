import { z } from "zod";

const maxYear = new Date().getFullYear() + 1;

export const listingFormSchema = z.object({
  make: z.string().trim().min(1, "Merek wajib diisi").max(50, "Merek maksimal 50 karakter"),
  model: z.string().trim().min(1, "Model wajib diisi").max(50, "Model maksimal 50 karakter"),
  year: z.coerce
    .number()
    .int("Tahun harus bilangan bulat")
    .min(1990, "Tahun minimal 1990")
    .max(maxYear, `Tahun maksimal ${maxYear}`),
  mileageKm: z.coerce
    .number()
    .int("Kilometer harus bilangan bulat")
    .min(0, "Kilometer tidak boleh negatif")
    .max(2_000_000, "Kilometer maksimal 2.000.000"),
  priceIdr: z.coerce
    .number()
    .int("Harga harus bilangan bulat")
    .min(1_000_000, "Harga minimal Rp 1.000.000")
    .max(2_000_000_000, "Harga maksimal Rp 2.000.000.000"),
  description: z.string().trim().min(1, "Deskripsi wajib diisi").max(2000, "Deskripsi maksimal 2000 karakter"),
  transmission: z.enum(["Manual", "Automatic"], { message: "Pilih jenis transmisi" }),
  fuelType: z.enum(["Bensin", "Diesel", "Hybrid", "Listrik"], { message: "Pilih jenis bahan bakar" }),
  location: z.string().trim().min(1, "Lokasi wajib diisi").max(50, "Lokasi maksimal 50 karakter"),
  plate: z.string().trim().max(15, "Plat maksimal 15 karakter").optional().default(""),
  color: z.string().trim().max(30, "Warna maksimal 30 karakter").optional().default(""),
  engineCc: z.coerce.number().int().min(0).max(10_000).optional().default(0),
  ownerCount: z.coerce.number().int().min(0).max(99).optional().default(0),
  taxMonth: z.coerce.number().int().min(0).max(12).optional().default(0),
  taxYear: z.coerce.number().int().min(0).max(2100).optional().default(0),
}).refine(
  (data) => !(data.taxMonth > 0 && data.taxYear === 0),
  { message: "Tahun pajak harus diisi jika bulan pajak diisi", path: ["taxYear"] }
).refine(
  (data) => !(data.taxYear > 0 && data.taxMonth === 0),
  { message: "Bulan pajak harus diisi jika tahun pajak diisi", path: ["taxMonth"] }
);
