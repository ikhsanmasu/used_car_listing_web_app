import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

// createdAt staggered one day apart so "newest" ordering is deterministic.
const day = 24 * 60 * 60 * 1000;
const base = Date.parse("2026-07-01T09:00:00+07:00");

const listings = [
  { make: "Toyota", model: "Avanza 1.3 G MT", year: 2019, mileageKm: 45000, priceIdr: 155_000_000, transmission: "Manual", fuelType: "Bensin", location: "Jakarta Selatan", status: "PUBLISHED", imageUrl: "/images/cars/avanza.svg", description: "Avanza G manual 2019, tangan pertama, servis rutin di bengkel resmi. Pajak hidup, ban masih tebal, interior bersih. Cocok untuk keluarga atau usaha." },
  { make: "Daihatsu", model: "Xenia R MT", year: 2018, mileageKm: 62000, priceIdr: 128_000_000, transmission: "Manual", fuelType: "Bensin", location: "Bekasi", status: "PUBLISHED", imageUrl: null, description: "Xenia R 2018 manual, pemakaian pribadi dalam kota. Mesin halus, AC dingin, kaki-kaki senyap. Surat-surat lengkap." },
  { make: "Honda", model: "Brio RS CVT", year: 2021, mileageKm: 28000, priceIdr: 185_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Bandung", status: "PUBLISHED", imageUrl: "/images/cars/brio.svg", description: "Brio RS matic 2021, km rendah, warna merah favorit. Sangat irit untuk harian. Tidak bekas tabrak atau banjir." },
  { make: "Honda", model: "Jazz RS CVT", year: 2017, mileageKm: 75000, priceIdr: 175_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Barat", status: "PUBLISHED", imageUrl: null, description: "Jazz RS 2017 matic, body mulus, mesin kering. Riwayat servis lengkap di Honda. Harga masih bisa nego tipis." },
  { make: "Honda", model: "HR-V 1.5 E CVT", year: 2019, mileageKm: 54000, priceIdr: 265_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Tangerang", status: "PUBLISHED", imageUrl: null, description: "HR-V E 2019, SUV kompak nyaman untuk keluarga muda. Jok kulit, kamera mundur, sensor parkir berfungsi semua." },
  { make: "Toyota", model: "Fortuner 2.4 VRZ AT", year: 2020, mileageKm: 48000, priceIdr: 465_000_000, transmission: "Automatic", fuelType: "Diesel", location: "Surabaya", status: "PUBLISHED", imageUrl: "/images/cars/fortuner.svg", description: "Fortuner VRZ diesel 2020, tangan pertama, rawatan apik. Interior orisinal tanpa cacat. Siap pakai luar kota." },
  { make: "Toyota", model: "Kijang Innova 2.0 G AT", year: 2016, mileageKm: 98000, priceIdr: 235_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Timur", status: "PUBLISHED", imageUrl: null, description: "Innova G bensin 2016, MPV sejuta umat, mesin bandel. Bekas pemakaian keluarga, bukan ex rental." },
  { make: "Mitsubishi", model: "Xpander Ultimate AT", year: 2022, mileageKm: 21000, priceIdr: 245_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Depok", status: "PUBLISHED", imageUrl: null, description: "Xpander Ultimate 2022, varian tertinggi, km sangat rendah. Garansi resmi masih berjalan. Seperti beli baru." },
  { make: "Toyota", model: "Rush S TRD AT", year: 2021, mileageKm: 35000, priceIdr: 235_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Bogor", status: "PUBLISHED", imageUrl: null, description: "Rush TRD 2021, SUV 7-seater tangguh. Body kit orisinal TRD, kamera 360. Pajak panjang." },
  { make: "Daihatsu", model: "Terios R AT", year: 2020, mileageKm: 41000, priceIdr: 215_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Utara", status: "PUBLISHED", imageUrl: null, description: "Terios R 2020 matic, kondisi istimewa, servis berkala tercatat. Ban baru ganti 4 pcs bulan lalu." },
  { make: "Suzuki", model: "Ertiga GX AT", year: 2019, mileageKm: 58000, priceIdr: 165_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Semarang", status: "PUBLISHED", imageUrl: null, description: "Ertiga GX 2019, MPV irit dan nyaman. AC double blower dingin, jok baris ketiga jarang dipakai." },
  { make: "Honda", model: "CR-V 1.5 Turbo", year: 2018, mileageKm: 67000, priceIdr: 335_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Selatan", status: "PUBLISHED", imageUrl: null, description: "CR-V Turbo 2018, mesin responsif dan halus. Panoramic roof, power back door. Rawatan bengkel resmi dari baru." },
  { make: "Toyota", model: "Agya G AT", year: 2022, mileageKm: 15000, priceIdr: 145_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Tangerang Selatan", status: "PUBLISHED", imageUrl: null, description: "Agya G 2022 km rendah banget, LCGC paling laris. Irit, gampang parkir, cocok mobil pertama." },
  { make: "Wuling", model: "Almaz RS AT", year: 2021, mileageKm: 33000, priceIdr: 255_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Pusat", status: "PUBLISHED", imageUrl: null, description: "Almaz RS 2021, fitur melimpah: sunroof, ADAS, head unit besar. Kondisi mulus, pemakaian pribadi." },
  { make: "Honda", model: "Civic Turbo Sedan", year: 2017, mileageKm: 88000, priceIdr: 295_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Bandung", status: "DRAFT", imageUrl: null, description: "Civic Turbo 2017, sedan sporty bertenaga. Baru selesai detailing, foto menyusul sebelum dipublikasikan." },
  { make: "Toyota", model: "Corolla Altis V AT", year: 2015, mileageKm: 112000, priceIdr: 198_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Barat", status: "DRAFT", imageUrl: null, description: "Altis V 2015, sedan nyaman untuk eksekutif muda. Masih menunggu hasil inspeksi bengkel sebelum tayang." },
  { make: "Daihatsu", model: "Sigra R MT", year: 2020, mileageKm: 47000, priceIdr: 115_000_000, transmission: "Manual", fuelType: "Bensin", location: "Bekasi", status: "DRAFT", imageUrl: null, description: "Sigra R 2020, LCGC 7-seater paling ekonomis. Draft — menunggu perpanjangan pajak selesai." },
  { make: "Toyota", model: "Avanza 1.5 Veloz AT", year: 2021, mileageKm: 39000, priceIdr: 225_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Bandung", status: "SOLD", imageUrl: null, description: "Avanza Veloz 2021 matic, varian tertinggi. Sudah laku ke pembeli dari Bandung — dipertahankan sebagai arsip." },
  { make: "Honda", model: "Mobilio RS CVT", year: 2016, mileageKm: 94000, priceIdr: 138_000_000, transmission: "Automatic", fuelType: "Bensin", location: "Jakarta Timur", status: "SOLD", imageUrl: null, description: "Mobilio RS 2016, terjual cepat dalam 3 hari setelah tayang. Unit bersih dengan servis record lengkap." },
  { make: "Mitsubishi", model: "Pajero Sport Dakar AT", year: 2019, mileageKm: 71000, priceIdr: 425_000_000, transmission: "Automatic", fuelType: "Diesel", location: "Surabaya", status: "SOLD", imageUrl: null, description: "Pajero Dakar 2019 diesel, sudah berpindah tangan. SUV ladder frame favorit untuk perjalanan jauh." },
].map((listing, index) => ({ ...listing, createdAt: new Date(base + index * day) }));

async function main() {
  await db.listing.deleteMany();
  await db.listing.createMany({ data: listings });
  const count = await db.listing.count();
  console.log(`Seeded ${count} listings (${listings.filter((l) => l.status === "PUBLISHED").length} PUBLISHED)`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
