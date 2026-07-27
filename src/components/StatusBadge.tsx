import { ListingStatus } from "@prisma/client";

const styles: Record<ListingStatus, string> = {
  DRAFT: "bg-slate-100 text-slate-700 border-slate-300",
  PUBLISHED: "bg-green-100 text-green-800 border-green-300",
  SOLD: "bg-red-100 text-red-800 border-red-300",
};

const labels: Record<ListingStatus, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Tayang",
  SOLD: "Terjual",
};

export function StatusBadge({ status }: { status: ListingStatus }) {
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
