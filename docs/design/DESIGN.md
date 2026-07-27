# DESIGN — UI/UX contract

Filled by the ui-designer at task 2.0; amended only by the ui-designer. Frontend-dev implements this verbatim and reports gaps instead of improvising.

## 1. Direction

**Terpercaya, tenang, cepat discan.** A used-car marketplace sells trust: clean surfaces, conservative slate/blue palette, one accent, no decoration that doesn't help someone compare cars. Utility over decoration.

## 2. Tokens (stock Tailwind only)

- Surfaces: page bg `bg-slate-50`; card `bg-white border border-slate-200`; table header `bg-slate-100`
- Text: primary `text-slate-900`; secondary `text-slate-600`; muted `text-slate-400`
- Accent: `bg-blue-600 text-white hover:bg-blue-700`; focus ring everywhere interactive: `focus:outline-none focus:ring-2 focus:ring-blue-500`
- Status badges (rounded-full border px-2.5 py-0.5 text-xs font-semibold, AA on white):
  - DRAFT: `bg-slate-100 text-slate-700 border-slate-300`
  - PUBLISHED: `bg-green-100 text-green-800 border-green-300`
  - SOLD: `bg-red-100 text-red-800 border-red-300`
- Radius: cards/buttons `rounded-lg`; inputs/badges `rounded-md`
- Shadow: cards `shadow-sm`, card hover `hover:shadow-md` — nothing stronger
- Spacing scale: only Tailwind steps 2, 4, 6, 8 (p-4, gap-4, space-y-6, mt-8)

## 3. Typography

- h1: `text-2xl sm:text-3xl font-semibold text-slate-900`
- h2: `text-xl font-semibold text-slate-900`
- h3 / card title: `text-base font-semibold text-slate-900`
- Body: `text-sm sm:text-base text-slate-700`
- Meta (mileage, dates, hints): `text-xs text-slate-500`
- Price: `text-lg font-semibold text-slate-900`
- Max 2 weights: 400 + 600.

## 4. Component inventory

- **ListingCard** `{ listing }` — `<a>` to `/listings/[id]`, block card. Top: 16:9 image (`object-cover w-full aspect-video`) or placeholder (`bg-slate-100` box, centered car emoji 🚗 `text-4xl`, `text-slate-400` label "Foto belum tersedia"). Body `p-4 space-y-2`: title `{make} {model} ({year})`, price (Price style), mileage meta `{formatKm}`.
- **StatusBadge** `{ status }` — badge tokens above; label: DRAFT→"Draft", PUBLISHED→"Tayang", SOLD→"Terjual".
- **FilterBar** `{ makes, current }` — server-rendered `<form method="get" action="/">`, `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4` inside a card `p-4`. Fields (all labeled): search text "Cari (merek/model)", make select "Merek" (first option value="" "Semua merek"), yearMin/yearMax number "Tahun min/maks", priceMin/priceMax number "Harga min/maks (Rp)", mileageMax number "KM maks", sort select "Urutkan" (newest "Terbaru", price-asc "Harga termurah", price-desc "Harga termahal", mileage-asc "KM terendah", year-desc "Tahun terbaru"). No `page` input (submitting always returns to page 1). Footer `flex gap-4`: submit Button primary "Terapkan", reset `<a href="/">` Button secondary "Reset".
- **Pagination** `{ page, totalPages, buildHref }` — `buildHref` is a function `page => string` built server-side preserving current params. Row `flex items-center justify-between gap-4`: prev link "← Sebelumnya" (disabled-looking `text-slate-400 pointer-events-none` on page 1), center meta "Halaman {page} dari {totalPages}", next "Berikutnya →" (disabled on last). Links styled as secondary Buttons. Rendered only when totalPages > 1.
- **EmptyState** `{ title, body, actionHref?, actionLabel? }` — centered card `p-8 text-center space-y-4`: title h2, body secondary, optional action link (primary Button).
- **ListingTable** `{ listings }` (admin) — wrapper `overflow-x-auto`, table `w-full text-sm`; th `text-left p-4 font-semibold text-slate-600 bg-slate-100`; td `p-4 border-t border-slate-200`. Columns: Mobil (make model + year meta), Harga, Status (StatusBadge), Diubah (updatedAt `dd MMM yyyy HH:mm` id-ID), Aksi (`flex gap-2`).
- **FormField** `{ label, name, error?, children }` — label `block text-sm font-semibold text-slate-700 mb-2` with `htmlFor`; input/select/textarea passed as children with `id={name}`; error `text-xs text-red-600 mt-2` when present. Shared input class: `w-full rounded-md border border-slate-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`.
- **Button** `{ variant, ... }` — base `inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50`. Variants: primary (accent), secondary `bg-white border border-slate-300 text-slate-700 hover:bg-slate-50`, danger `bg-red-600 text-white hover:bg-red-700`.
- **ConfirmDialog** `{ title, body, confirmLabel, action }` (client) — trigger Button opens a fixed overlay (`fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50`) with a card `p-6 space-y-4 max-w-sm w-full`: title h2, body secondary, footer `flex justify-end gap-4` — secondary "Batal" closes, danger confirm submits `action` (a server action passed via form). Close on Batal only (no backdrop-click close — deliberate, avoids accidental dismiss).

## 5. Page layouts (mobile-first)

- **Shell** (public + admin): `min-h-screen bg-slate-50`; header `bg-white border-b border-slate-200`, inner `max-w-6xl mx-auto px-4 py-4 flex items-center justify-between` — brand `<a href="/">` h3 "MobilBekas.id", right slot: nav link "Admin" (public) or user menu (admin). Main `max-w-6xl mx-auto px-4 py-8 space-y-6`.
- **`/` grid**: FilterBar, then result meta "Menampilkan {shown} dari {total} mobil", then `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6`, then Pagination.
- **`/listings/[id]`**: `max-w-3xl mx-auto space-y-6`. Back link "← Kembali ke daftar". Card: 16:9 image/placeholder, then `p-6 space-y-4`: row title + StatusBadge (SOLD only), price (text-2xl), spec grid `grid grid-cols-2 gap-4` (Tahun, Kilometer, Merek, Model — label meta + value body), "Deskripsi" h2 + body `whitespace-pre-line`.
- **`/admin` table**: header row (h1 "Kelola Listing" + primary link-button "+ Tambah Listing"), then ListingTable card. Row actions: "Ubah" link (secondary), transition Buttons (secondary, small), "Hapus" (danger, small) via ConfirmDialog.
- **`/admin/listings/new` + `/edit`**: `max-w-xl space-y-6`: back link, h1, card `p-6` with form `space-y-4`: FormFields (Merek, Model, Tahun, Kilometer, Harga, URL Gambar opsional, Deskripsi textarea rows=5), footer `flex gap-4`: submit primary ("Simpan"), cancel link (secondary "Batal" → /admin).
- **`/admin/login`**: `max-w-sm mx-auto mt-24` card `p-6 space-y-4`: h1 "Masuk Admin", FormField password "Password", submit primary full-width "Masuk". Error alert `rounded-md bg-red-50 border border-red-300 text-red-800 text-sm p-4` when login fails.

## 6. UX states matrix

| Page | Loading | Empty (copy) | Error (copy) |
|---|---|---|---|
| `/` | `loading.tsx`: 6 skeleton cards `animate-pulse bg-slate-200 aspect-video` + bar | No PUBLISHED at all: "Belum ada mobil yang dijual saat ini." | `error.tsx`: "Gagal memuat halaman. Coba muat ulang." + retry button |
| `/` zero-results | — | "Tidak ada mobil yang cocok dengan filter kamu." + "Coba longgarkan filter atau reset pencarian." + Reset action | — |
| `/listings/[id]` | skeleton block | — | DRAFT/unknown → `not-found.tsx`: "Listing tidak ditemukan atau belum dipublikasikan." + back link |
| `/admin` | — | "Belum ada listing. Buat listing pertama kamu." + Tambah action | — |
| `/admin/login` | — | — | "Password salah. Coba lagi." |
| forms | submit disabled + label "Menyimpan…" | — | field errors inline (red, per FormField); action-level error alert top of form |

## 7. Accessibility notes

- Every input has a visible `<label htmlFor>`; errors sit inside the FormField (adjacent to input).
- Focus order = DOM order; all interactive elements get the blue focus ring; buttons/links min height 40px (`py-2` + text-sm meets it).
- Badges: color + text label (never color alone); all badge pairs pass AA on white.
- Cards are single `<a>` elements (large tap target, keyboard-focusable).
- Table: `<th scope="col">`; ConfirmDialog traps attention via overlay, Escape not required (Batal is the explicit path).

## Changelog

- 2026-07-27 — initial fill by ui-designer (task 2.0)
