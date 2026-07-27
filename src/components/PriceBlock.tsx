import { formatIdr } from "@/lib/format";

const sizes = {
  card: "text-2xl px-4 py-3",
  detail: "text-4xl px-6 py-4",
} as const;

export function PriceBlock({ priceIdr, size }: { priceIdr: number; size: keyof typeof sizes }) {
  return (
    <p
      className={`bg-clay text-paper font-display font-bold border-t-2 border-b-2 border-ink/10 ${sizes[size]}`}
    >
      {formatIdr(priceIdr)}
    </p>
  );
}
