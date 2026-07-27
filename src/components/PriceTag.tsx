import { formatIdr } from "@/lib/format";

const sizes = {
  card: "px-3 py-2 text-xl",
  detail: "px-4 py-3 text-3xl",
} as const;

export function PriceTag({ priceIdr, size }: { priceIdr: number; size: keyof typeof sizes }) {
  return (
    <p className={`bg-signal font-display font-extrabold tracking-tight text-ink ${sizes[size]}`}>
      {formatIdr(priceIdr)}
    </p>
  );
}
