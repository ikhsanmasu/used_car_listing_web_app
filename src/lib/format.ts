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
