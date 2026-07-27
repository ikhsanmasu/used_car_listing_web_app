import { ListingStatus } from "@prisma/client";
import { canTransition } from "@/lib/listings";
import { transitionListingAction } from "./actions";
import { Button } from "@/components/Button";

const targetLabels: Partial<Record<ListingStatus, string>> = {
  PUBLISHED: "Tayangkan",
  SOLD: "Tandai Terjual",
  DRAFT: "Tarik ke Draft",
};

export function TransitionButtons({ id, status }: { id: string; status: ListingStatus }) {
  const targets = (Object.values(ListingStatus) as ListingStatus[]).filter(
    (to) => to !== status && canTransition(status, to)
  );
  return (
    <>
      {targets.map((to) => (
        <form key={to} action={transitionListingAction.bind(null, id, to)}>
          <Button type="submit" variant="secondary">
            {targetLabels[to]}
          </Button>
        </form>
      ))}
    </>
  );
}
