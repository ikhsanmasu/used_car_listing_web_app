const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("id-ID");

export function formatIdr(amount: number): string {
  return idrFormatter.format(amount);
}

export function formatKm(km: number): string {
  return `${numberFormatter.format(km)} km`;
}

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatDateTime(date: Date): string {
  return dateTimeFormatter.format(date);
}

export function formatCc(cc: number): string {
  return `${numberFormatter.format(cc)} cc`;
}

/** Indonesian month names, 1-indexed. */
const MONTHS = [
  "",
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function formatTax(month: number, year: number): string {
  if (month <= 0 || month > 12 || year <= 0) return "";
  return `${MONTHS[month]}/${year}`;
}
