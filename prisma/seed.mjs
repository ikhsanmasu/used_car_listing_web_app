import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

// createdAt staggered one day apart so "newest" ordering is deterministic.
const day = 24 * 60 * 60 * 1000;
const base = Date.parse("2026-07-01T09:00:00+07:00");

// Images sourced from Unsplash — free to use, no attribution required.
// Each listing gets one representative car photo.
const IMG = (id) => `https://images.unsplash.com/${id}?w=800&h=600&fit=crop`;

// Plate: realistic area codes (B=Jakarta, D=Bandung, L=Surabaya, etc.)
const listings = [
  { make: "Toyota", model: "Avanza 1.3 G MT", year: 2019, mileageKm: 45000, priceIdr: 155_000_000, plate: "B 1234 XYZ", color: "Silver", engineCc: 1300, ownerCount: 1, taxMonth: 6, taxYear: 2027, transmission: "Manual", fuelType: "Bensin", location: "Jakarta Selatan", status: "PUBLISHED", image: "photo-1547245324-d777c6f05e80", description: "Avanza G manual 2019, tangan pertama, servis rutin di bengkel resmi. Pajak hidup, ban masih tebal, interior bersih. Cocok untuk keluarga atau usaha." },
  { make: "Daihatsu", model: "Xenia R MT", year: 2018, mileageKm: 62000, priceIdr: 128_000_000, plate: "B 5678 ABC", color: "Putih", engineCc: 1300, ownerCount: 2, taxMonth: 3, taxYear: 2027, transmission: "Manual", fuelType: "Bensin", location: "Bekasi", status: "PUBLISHED", image: "photo-1600191762849-bf8fd13e9dc0", description: "Xenia R 2018 manual, pemakaian pribadi dalam kota. Mesin halus, AC dingin, kaki-kaki senyap. Surat-surat lengkap." },
  { make: "Honda", model: "Brio RS CVT", year: 2021, mileageKm: 28000, priceIdr: 185_000_000, plate: "D 2468 DEF", color: "Merah", engineCc: 1200, ownerCount: 1, taxMonth: 11, taxYear: 2027, transmission: "Automatic", fuelType: "Bensin", location: "Bandung", status: "PUBLISHED", image: "photo-1675310534327-1bdab1c9ae0f", description: "Brio RS matic 2021, km rendah, warna merah favorit. Sangat irit untuk harian. Tidak bekas tabrak atau banjir." },
  { make: "Honda", model: "Jazz RS CVT", year: 2017, mileageKm: 75000, priceIdr: 175_000_000, plate: "B 9012 GHI", color: "Putih", engineCc: 1500, ownerCount: 2, taxMonth: 1, taxYear: 2027, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Barat", status: "PUBLISHED", image: "photo-1585503418537-88331351ad99", description: "Jazz RS 2017 matic, body mulus, mesin kering. Riwayat servis lengkap di Honda. Harga masih bisa nego tipis." },
  { make: "Honda", model: "HR-V 1.5 E CVT", year: 2019, mileageKm: 54000, priceIdr: 265_000_000, plate: "B 3456 JKL", color: "Hitam", engineCc: 1500, ownerCount: 1, taxMonth: 8, taxYear: 2027, transmission: "Automatic", fuelType: "Bensin", location: "Tangerang", status: "PUBLISHED", image: "photo-1519641471654-76ce0107ad1b", description: "HR-V E 2019, SUV kompak nyaman untuk keluarga muda. Jok kulit, kamera mundur, sensor parkir berfungsi semua." },
  { make: "Toyota", model: "Fortuner 2.4 VRZ AT", year: 2020, mileageKm: 48000, priceIdr: 465_000_000, plate: "L 7890 MNO", color: "Putih", engineCc: 2400, ownerCount: 1, taxMonth: 4, taxYear: 2028, transmission: "Automatic", fuelType: "Diesel", location: "Surabaya", status: "PUBLISHED", image: "photo-1533473359331-0135ef1b58bf", description: "Fortuner VRZ diesel 2020, tangan pertama, rawatan apik. Interior orisinal tanpa cacat. Siap pakai luar kota." },
  { make: "Toyota", model: "Kijang Innova 2.0 G AT", year: 2016, mileageKm: 98000, priceIdr: 235_000_000, plate: "B 1122 PQR", color: "Hitam", engineCc: 2000, ownerCount: 2, taxMonth: 12, taxYear: 2026, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Timur", status: "PUBLISHED", image: "photo-1498887960847-2a5e46312788", description: "Innova G bensin 2016, MPV sejuta umat, mesin bandel. Bekas pemakaian keluarga, bukan ex rental." },
  { make: "Mitsubishi", model: "Xpander Ultimate AT", year: 2022, mileageKm: 21000, priceIdr: 245_000_000, plate: "B 3344 STU", color: "Silver", engineCc: 1500, ownerCount: 1, taxMonth: 5, taxYear: 2028, transmission: "Automatic", fuelType: "Bensin", location: "Depok", status: "PUBLISHED", image: "photo-1654688554491-69d21d38fb91", description: "Xpander Ultimate 2022, varian tertinggi, km sangat rendah. Garansi resmi masih berjalan. Seperti beli baru." },
  { make: "Toyota", model: "Rush S TRD AT", year: 2021, mileageKm: 35000, priceIdr: 235_000_000, plate: "F 5566 VWX", color: "Hitam", engineCc: 1500, ownerCount: 1, taxMonth: 2, taxYear: 2028, transmission: "Automatic", fuelType: "Bensin", location: "Bogor", status: "PUBLISHED", image: "photo-1652717053531-d4ff99d8f60e", description: "Rush TRD 2021, SUV 7-seater tangguh. Body kit orisinal TRD, kamera 360. Pajak panjang." },
  { make: "Daihatsu", model: "Terios R AT", year: 2020, mileageKm: 41000, priceIdr: 215_000_000, plate: "B 7788 YZA", color: "Putih", engineCc: 1500, ownerCount: 1, taxMonth: 9, taxYear: 2027, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Utara", status: "PUBLISHED", image: "photo-1733145800960-f3601731a85b", description: "Terios R 2020 matic, kondisi istimewa, servis berkala tercatat. Ban baru ganti 4 pcs bulan lalu." },
  { make: "Suzuki", model: "Ertiga GX AT", year: 2019, mileageKm: 58000, priceIdr: 165_000_000, plate: "H 9900 BCD", color: "Silver", engineCc: 1500, ownerCount: 1, taxMonth: 7, taxYear: 2027, transmission: "Automatic", fuelType: "Bensin", location: "Semarang", status: "PUBLISHED", image: "photo-1623869675781-80aa31012a5a", description: "Ertiga GX 2019, MPV irit dan nyaman. AC double blower dingin, jok baris ketiga jarang dipakai." },
  { make: "Honda", model: "CR-V 1.5 Turbo", year: 2018, mileageKm: 67000, priceIdr: 335_000_000, plate: "B 1120 EFG", color: "Abu-abu", engineCc: 1500, ownerCount: 2, taxMonth: 10, taxYear: 2027, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Selatan", status: "PUBLISHED", image: "photo-1506015391300-4802dc74de2e", description: "CR-V Turbo 2018, mesin responsif dan halus. Panoramic roof, power back door. Rawatan bengkel resmi dari baru." },
  { make: "Toyota", model: "Agya G AT", year: 2022, mileageKm: 15000, priceIdr: 145_000_000, plate: "B 4455 HIJ", color: "Kuning", engineCc: 1200, ownerCount: 1, taxMonth: 3, taxYear: 2028, transmission: "Automatic", fuelType: "Bensin", location: "Tangerang Selatan", status: "PUBLISHED", image: "photo-1570761511122-dd6342842496", description: "Agya G 2022 km rendah banget, LCGC paling laris. Irit, gampang parkir, cocok mobil pertama." },
  { make: "Wuling", model: "Almaz RS AT", year: 2021, mileageKm: 33000, priceIdr: 255_000_000, plate: "B 6677 KLM", color: "Putih", engineCc: 1500, ownerCount: 1, taxMonth: 6, taxYear: 2028, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Pusat", status: "PUBLISHED", image: "photo-1665059613973-3e0eef25ac0b", description: "Almaz RS 2021, fitur melimpah: sunroof, ADAS, head unit besar. Kondisi mulus, pemakaian pribadi." },
  { make: "Honda", model: "Civic Turbo Sedan", year: 2017, mileageKm: 88000, priceIdr: 295_000_000, plate: "D 8899 NOP", color: "Putih", engineCc: 1500, ownerCount: 2, taxMonth: 8, taxYear: 2026, transmission: "Automatic", fuelType: "Bensin", location: "Bandung", status: "DRAFT", image: "photo-1615063029891-497bebd4f03c", description: "Civic Turbo 2017, sedan sporty bertenaga. Baru selesai detailing, foto menyusul sebelum dipublikasikan." },
  { make: "Toyota", model: "Corolla Altis V AT", year: 2015, mileageKm: 112000, priceIdr: 198_000_000, plate: "B 2211 QRS", color: "Hitam", engineCc: 1800, ownerCount: 3, taxMonth: 1, taxYear: 2026, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Barat", status: "DRAFT", image: "photo-1565043666747-69f6646db940", description: "Altis V 2015, sedan nyaman untuk eksekutif muda. Masih menunggu hasil inspeksi bengkel sebelum tayang." },
  { make: "Daihatsu", model: "Sigra R MT", year: 2020, mileageKm: 47000, priceIdr: 115_000_000, plate: "B 4433 TUV", color: "Silver", engineCc: 1000, ownerCount: 1, taxMonth: 4, taxYear: 2026, transmission: "Manual", fuelType: "Bensin", location: "Bekasi", status: "DRAFT", image: "photo-1596157783429-027a9773431a", description: "Sigra R 2020, LCGC 7-seater paling ekonomis. Draft — menunggu perpanjangan pajak selesai." },
  { make: "Toyota", model: "Avanza 1.5 Veloz AT", year: 2021, mileageKm: 39000, priceIdr: 225_000_000, plate: "D 5544 WXY", color: "Putih", engineCc: 1500, ownerCount: 1, taxMonth: 11, taxYear: 2027, transmission: "Automatic", fuelType: "Bensin", location: "Bandung", status: "SOLD", image: "photo-1566347287034-6b62f7a1f879", description: "Avanza Veloz 2021 matic, varian tertinggi. Sudah laku ke pembeli dari Bandung — dipertahankan sebagai arsip." },
  { make: "Honda", model: "Mobilio RS CVT", year: 2016, mileageKm: 94000, priceIdr: 138_000_000, plate: "B 7755 ZAB", color: "Silver", engineCc: 1500, ownerCount: 2, taxMonth: 5, taxYear: 2026, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Timur", status: "SOLD", image: "photo-1581862142388-23e1c52ca091", description: "Mobilio RS 2016, terjual cepat dalam 3 hari setelah tayang. Unit bersih dengan servis record lengkap." },
  { make: "Mitsubishi", model: "Pajero Sport Dakar AT", year: 2019, mileageKm: 71000, priceIdr: 425_000_000, plate: "L 9988 CDE", color: "Hitam", engineCc: 2500, ownerCount: 1, taxMonth: 2, taxYear: 2028, transmission: "Automatic", fuelType: "Diesel", location: "Surabaya", status: "SOLD", image: "photo-1639280791656-5f8506ff21d2", description: "Pajero Dakar 2019 diesel, sudah berpindah tangan. SUV ladder frame favorit untuk perjalanan jauh." },
];

async function main() {
  // Delete all existing data (cascades to ListingImage)
  await db.listing.deleteMany();

  for (let i = 0; i < listings.length; i++) {
    const { image, ...data } = listings[i];
    await db.listing.create({
      data: {
        ...data,
        createdAt: new Date(base + i * day),
        images: {
          create: { url: IMG(image), order: 0 },
        },
      },
    });
  }

  const count = await db.listing.count();
  const published = listings.filter((l) => l.status === "PUBLISHED").length;
  console.log(`Seeded ${count} listings (${published} PUBLISHED) with real car photos`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
