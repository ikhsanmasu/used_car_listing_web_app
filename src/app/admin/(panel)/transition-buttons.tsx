import { ListingStatus } from "@prisma/client";
import { canTransition } from "@/lib/transitions";
import { transitionListingAction } from "./actions";

type IconDef = { label: string; title: string; path: string };

const icons: Partial<Record<ListingStatus, IconDef>> = {
  PUBLISHED: {
    label: "Terbitkan",
    title: "Terbitkan",
    path: "M5 12h14M12 5l7 7-7 7",
  },
  SOLD: {
    label: "Tandai terjual",
    title: "Tandai terjual",
    path: "M20 6L9 17l-5-5",
  },
  DRAFT: {
    label: "Tarik ke draft",
    title: "Tarik ke draft",
    path: "M19 12H5M12 19l-7-7 7-7",
  },
};

export function TransitionButtons({ id, status }: { id: string; status: ListingStatus }) {
  const targets = (Object.values(ListingStatus) as ListingStatus[]).filter(
    (to) => to !== status && canTransition(status, to)
  );
  return (
    <>
      {targets.map((to) => {
        const icon = icons[to];
        if (!icon) return null;
        return (
          <form key={to} action={transitionListingAction.bind(null, id, to)}>
            <button
              type="submit"
              title={icon.title}
              className="inline-flex items-center justify-center rounded-md p-1 text-ink-muted hover:bg-surface hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label={icon.label}>
                <path d={icon.path} />
              </svg>
            </button>
          </form>
        );
      })}
    </>
  );
}
