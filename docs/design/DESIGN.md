# DESIGN — UI/UX contract (v2, "Lembar inspeksi")

Owner: ui-designer per `.claude/agents/ui-designer.md`. Frontend-dev implements this verbatim and reports gaps instead of improvising. Instructions in English; user-facing strings in Bahasa Indonesia.

## 1. Direction

**"Lembar inspeksi"** — a data instrument for verifying a used car before spending Rp 200 juta. Photo, price, then verifiable facts in a fixed order. Density is a feature. Signature: **harga kaca depan** — the price as a heavy display block on a solid signal-amber bar; everything around it stays quiet.

## 2. Tokens (Tailwind v4 `@theme` in `globals.css` — no arbitrary hex in components)

Fonts via `next/font/google` (self-hosted, works offline) exposed as CSS vars, mapped in `@theme`:

| Utility | Font | Use |
|---|---|---|
| `font-display` | Archivo (500–800) | `font-extrabold tracking-tight`; price blocks, page H1, section H2 ONLY |
| `font-body` | Instrument Sans (400–600) | default on `<body>`, everything else |
| `font-data` | IBM Plex Mono (400–600) + `tabular-nums` | numbers in data contexts: km, tahun, table price, spec values |

Display price (card/detail signature) is Archivo per the display role; tabular numbers (admin table, spec table values) are mono. Mono is never decorative.

Palette — the whole palette (`@theme` tokens, no Tailwind default color classes anywhere):

| Token | Hex | Utility |
|---|---|---|
| ink | `#101312` | `text-ink`, `bg-ink`, `ring-ink` |
| ink-muted | `#4F5551` | `text-ink-muted` |
| hairline | `#DDE0DC` | `border-hairline`, skeleton fills |
| paper (app bg) | `#F2F3F0` | `bg-paper` |
| neutral | `#EDEFEC` | photo placeholder, DRAFT badge bg, table head |
| signal (amber) | `#F5B700` | `bg-signal` — always `text-ink`, never white text |
| published-bg/ink | `#E4F0E7` / `#1B6B3A` | badge |
| sold-bg/ink | `#F3E3E0` / `#8A2B1F` | badge; sold-ink doubles as the danger-action color |

Type scale (5 steps, ×1.25): `text-xs` meta · `text-sm` small body/table · `text-base` body · `text-xl` card price, H3 · `text-3xl` page H1, detail price.
Spacing: only `1 2 3 4 6 8 12 16 20 24`. Radius: `rounded-md` everywhere; `rounded-full` pill badges only.
Separation: cards are borderless (`bg-white` on `bg-paper`); `border border-hairline` only when two same-color surfaces touch (table rows, inputs); shadow banned except one floating-layer token `shadow-[0_8px_24px_rgba(16,19,18,0.10)]` (ConfirmDialog only).

**Amber rule (contract adaptation):** §0 locks the amber price bar onto every card + detail; a grid therefore shows several amber bars. The §5 "one amber per viewport" ban is applied as: amber exists ONLY in PriceTag bars and the primary button — no third use, ever.

## 3. Components

- **AppBar** — white bg, hairline bottom border. Brand `font-display font-bold` "MobilBekas.id". Right: ghost link (public: "Admin"; admin: "Lihat Situs") + (admin) secondary Button "Keluar".
- **PriceTag** `{ priceIdr, size: "card" | "detail" }` — the signature. `bg-signal text-ink font-display font-extrabold tracking-tight`; card: `text-xl px-3 py-2`; detail: `text-3xl px-4 py-3`. Full-width bar, no radius inside cards (flush with card edges). Value from `formatIdr` (full digits, never "jt").
- **CarCard** `{ listing }` — `<a>` to detail, `bg-white rounded-md overflow-hidden`, `hover:bg-paper` + ink focus ring. Order (fixed): foto 4:3 `aspect-[4/3] object-cover` (or neutral placeholder `bg-neutral` + `text-ink-muted text-sm` "Foto belum diunggah") → PriceTag bar flush below image → body `p-4 space-y-2`: title `text-base font-semibold` `{make} {model} ({year})` → meta `font-data text-sm text-ink-muted` `{98.500 km} · {Automatic} · {Bensin} · {Jakarta Selatan}`.
- **StatusBadge** `{ status }` — pill `rounded-full px-2.5 py-0.5 text-xs font-semibold`, labels UPPERCASE: DRAFT `bg-neutral text-ink-muted` "DRAFT"; PUBLISHED `bg-published-bg text-published-ink` "TAYANG"; SOLD `bg-sold-bg text-sold-ink` "TERJUAL".
- **FilterControl** `{ makes, current }` — server `<form method="get" action="/">`, no client JS. At `md+`: persistent sidebar (`w-64` in a `md:grid-cols-[16rem_1fr] gap-6` page grid), fields stacked `space-y-4`. Below `md`: the same form inside native `<details>` (`<summary>` "Filter & urutkan") — duplicated server-side per breakpoint; bottom sheet rejected (needs JS). Fields: Cari, Merek, Tahun min/maks, Harga min/maks (Rp), KM maks, Urutkan (Terbaru / Harga termurah / Harga termahal / KM terendah / Tahun terbaru). No `page` input. Footer: primary submit "Terapkan" + ghost link "Reset".
- **StateBlock** `{ title, body, actionHref?, actionLabel? }` — `bg-white rounded-md p-8 text-center space-y-4`: H2, body `text-ink-muted`, optional primary action.
- **ListingTable** (admin) — `bg-white rounded-md overflow-x-auto`, th `bg-neutral text-ink-muted text-left p-4 text-sm font-semibold`, td `p-4 border-t border-hairline text-sm`, price cell `font-data`, status via StatusBadge, "Diubah" `text-xs text-ink-muted`.
- **FormField** — label `text-sm font-semibold mb-2`, error `text-xs text-sold-ink mt-2`. Input class: `w-full bg-white rounded-md border border-hairline px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ink`.
- **Button** — base `inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-ink disabled:opacity-50`. primary `bg-signal text-ink hover:brightness-95`; secondary `bg-white border border-hairline text-ink hover:bg-paper`; ghost `text-ink-muted hover:text-ink hover:bg-paper`; danger `bg-sold-ink text-white hover:brightness-90`.
- **Pagination** — secondary-style prev/next + `text-xs text-ink-muted` "Halaman {x} dari {y}"; only when totalPages > 1.
- **ConfirmDialog** — overlay `bg-ink/50`, card `bg-white rounded-md p-6 space-y-4 max-w-sm` with the one allowed shadow; danger confirm, secondary "Batal".
- **SpecTable** (detail) — two-col key-value: groups in order Spesifikasi → Deskripsi. Key `text-sm text-ink-muted`, value `font-data text-sm` (text `font-body` for Deskripsi paragraph). Rows separated by hairline.

Absent-data rule (contract §2): trust chips, seller line, photo count, plat, angsuran, rating, Dokumen/Penjual spec groups — NOT rendered, because the schema has no such data. Never rendered greyed-out, never fabricated.

## 4. Pages

- **Public shell** — AppBar; main `max-w-6xl mx-auto px-4 py-8 space-y-6`. H1 `font-display text-3xl font-extrabold tracking-tight` "Daftar mobil bekas" + meta `text-xs text-ink-muted` "Menampilkan {n} dari {total} mobil".
- **`/`** — `md:grid md:grid-cols-[16rem_1fr] md:gap-6` with FilterControl; results `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4`.
- **`/listings/[id]`** — `max-w-3xl mx-auto space-y-6`; back ghost link "← Kembali ke daftar". Card: 4:3 image/placeholder → PriceTag `detail` → `p-6 space-y-6`: title row H1 + StatusBadge (SOLD only) → SpecTable (Spesifikasi: Merek, Model, Tahun, Kilometer, Transmisi, Bahan bakar, Lokasi; then Deskripsi `whitespace-pre-line font-body`).
- **`/admin`** — H1 "Kelola Listing" + primary "+ Tambah Listing"; error banner `bg-sold-bg text-sold-ink rounded-md p-4 text-sm` when `?error=`; ListingTable; row actions: "Ubah" (secondary), transitions (secondary), "Hapus" (danger via ConfirmDialog).
- **`/admin/listings/new|edit`** — `max-w-xl`, ghost back link, H1, `bg-white rounded-md p-6` form `space-y-4`; submit "Simpan", ghost "Batal".
- **`/admin/login`** — `max-w-sm mx-auto pt-24`: `bg-white rounded-md p-6 space-y-4`, H1 "Masuk Admin", password field, primary submit full width "Masuk".

## 5. States & copy (sentence case; errors state what happened + what to do)

| Where | Copy |
|---|---|
| `/` zero-results | "Belum ada mobil yang cocok. Coba longgarkan rentang harga atau tahun." + action "Hapus semua filter" → `/` |
| `/` no listings | "Belum ada mobil yang dijual saat ini." |
| `/` error | "Gagal memuat daftar mobil. Periksa koneksi lalu coba lagi." + "Muat ulang" |
| `/` loading | skeletons matching card geometry (4:3 block + 2 bars), `bg-hairline animate-pulse`, no spinner |
| detail 404 | "Listing tidak ditemukan atau belum dipublikasikan." + "← Kembali ke daftar" |
| photo empty | neutral block + "Foto belum diunggah" (no emoji, no stock art) |
| `/admin` empty | "Belum ada iklan. Pasang iklan pertama kamu, prosesnya sekitar 5 menit." + "Pasang iklan" |
| `/admin/login` error | "Password salah. Coba lagi." |
| forms pending | submit disabled, label "Menyimpan…" |
| transition buttons | "Terbitkan" (→TAYANG), "Tarik ke draft" (→DRAFT), "Tandai terjual" (→TERJUAL) |

## 6. Accessibility

Labels via `htmlFor` on every input; ink focus ring on all interactive elements; badges carry text (never color alone) at AA on their bg pairs; cards are single `<a>`; min target height 40px; `alertdialog` role on ConfirmDialog.

## Changelog

- 2026-07-27 — v2 per new ui-designer contract ("Lembar inspeksi"). Adaptations recorded: fonts via `next/font/google` + `@theme` tokens (contract's `<link>`/arbitrary-hex swapped for offline-proof native mechanisms); amber rule reinterpreted (§0 locked beats §5 — amber only in PriceTag + primary button); absent-data elements omitted rather than greyed; FilterControl keeps the no-JS GET form (sidebar at md+, `<details>` below; bottom sheet rejected); `transmission`/`fuelType`/`location` added to the schema so the meta row is real.
- 2026-07-27 — v1 initial fill (superseded).
