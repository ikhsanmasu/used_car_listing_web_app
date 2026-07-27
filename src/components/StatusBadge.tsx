import { ListingStatus } from "@prisma/client";

const styles: Record<ListingStatus, string> = {
  DRAFT: "bg-neutral text-ink-muted",
  PUBLISHED: "bg-published-bg text-published-ink",
  SOLD: "bg-sold-bg text-sold-ink",
};

const labels: Record<ListingStatus, string> = {
  DRAFT: "DRAFT",
  PUBLISHED: "TAYANG",
  SOLD: "TERJUAL",
};

export function StatusBadge({ status }: { status: ListingStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
