import { ListingStatus } from "@prisma/client";

const styles: Record<ListingStatus, string> = {
  DRAFT: "bg-border text-steel",
  PUBLISHED: "bg-pine-light text-pine",
  SOLD: "bg-clay-light text-clay",
};

const labels: Record<ListingStatus, string> = {
  DRAFT: "DRAFT",
  PUBLISHED: "TAYANG",
  SOLD: "TERJUAL",
};

export function StatusBadge({ status }: { status: ListingStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide uppercase ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
