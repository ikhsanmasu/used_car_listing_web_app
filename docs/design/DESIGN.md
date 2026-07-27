# DESIGN — UI/UX contract

Filled by the ui-designer agent at task 2.0; amended only by the ui-designer. Frontend-dev implements this verbatim and reports gaps instead of improvising.

## 1. Direction
TODO: 3 adjectives + one sentence of rationale for a used-car marketplace.

## 2. Tokens (stock Tailwind only)
TODO — concrete class strings:
- Surfaces: page bg / card / border
- Text: primary / secondary / muted
- Accent + focus ring
- Status badges: DRAFT / PUBLISHED / SOLD (bg + text classes each, AA contrast)
- Radius, shadow, spacing scale (which Tailwind steps are allowed)

## 3. Typography
TODO: heading scale (h1/h2/h3 classes), body, small/meta. Max 2 weights.

## 4. Component inventory
TODO — for each: props in one line + states. Keep minimal.
ListingCard, StatusBadge, FilterBar, SortSelect, Pagination, EmptyState, ListingTable (admin), FormField, Button (variants: primary/secondary/danger), ConfirmDialog.

## 5. Page layouts (mobile-first; note sm/md/lg changes)
TODO: `/` grid, `/listings/[id]`, `/admin` table, `/admin` create/edit form, `/admin/login`.

## 6. UX states matrix
TODO — per page: loading, empty (with actual copy), error (with actual copy), zero-results.

## 7. Accessibility notes
TODO: focus order, labels, badge contrast, touch targets.

## Changelog
- (date) — initial fill by ui-designer
