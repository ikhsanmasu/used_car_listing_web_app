import { ListingStatus } from "@prisma/client";

const ALLOWED_TRANSITIONS: Record<ListingStatus, readonly ListingStatus[]> = {
  DRAFT: ["PUBLISHED"],
  PUBLISHED: ["SOLD", "DRAFT"],
  SOLD: [],
};

export function canTransition(from: ListingStatus, to: ListingStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}
