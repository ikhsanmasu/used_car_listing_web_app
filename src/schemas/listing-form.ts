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
  imageUrl: z.preprocess(
    (value) => (typeof value === "string" && value.trim() !== "" ? value.trim() : undefined),
    z
      .string()
      .max(500, "URL gambar maksimal 500 karakter")
      .regex(/^(https?:\/\/|\/)/, "URL gambar harus diawali http://, https://, atau /")
      .optional()
  ),
});
