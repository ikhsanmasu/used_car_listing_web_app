import Link from "next/link";
import { SORT_OPTIONS, type ListingQuery, type SortOption } from "@/schemas/listing-query";
import { Button, buttonClasses } from "./Button";
import { FormField, inputClasses } from "./FormField";

const sortLabels: Record<SortOption, string> = {
  newest: "Terbaru",
  "price-asc": "Harga termurah",
  "price-desc": "Harga termahal",
  "mileage-asc": "KM terendah",
  "year-desc": "Tahun terbaru",
};

// The form is rendered twice (mobile disclosure + desktop sidebar) so it works
// with zero client JS; idPrefix keeps input ids unique across both instances.
function Fields({
  makes,
  current,
  idPrefix,
}: {
  makes: string[];
  current: ListingQuery;
  idPrefix: string;
}) {
  const id = (name: string) => `${idPrefix}${name}`;
  return (
    <div className="space-y-4">
      <FormField label="Cari (merek/model)" name="search" idPrefix={idPrefix}>
        <input
          id={id("search")}
          name="search"
          type="text"
          defaultValue={current.search}
          placeholder="cth: toyota avanza"
          className={inputClasses}
        />
      </FormField>
      <FormField label="Merek" name="make" idPrefix={idPrefix}>
        <select id={id("make")} name="make" defaultValue={current.make ?? ""} className={inputClasses}>
          <option value="">Semua merek</option>
          {makes.map((make) => (
            <option key={make} value={make}>
              {make}
            </option>
          ))}
        </select>
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Tahun min" name="yearMin" idPrefix={idPrefix}>
          <input
            id={id("yearMin")}
            name="yearMin"
            type="number"
            inputMode="numeric"
            defaultValue={current.yearMin ?? ""}
            placeholder="2015"
            className={inputClasses}
          />
        </FormField>
        <FormField label="Tahun maks" name="yearMax" idPrefix={idPrefix}>
          <input
            id={id("yearMax")}
            name="yearMax"
            type="number"
            inputMode="numeric"
            defaultValue={current.yearMax ?? ""}
            placeholder="2022"
            className={inputClasses}
          />
        </FormField>
      </div>
      <FormField label="Harga min (Rp)" name="priceMin" idPrefix={idPrefix}>
        <input
          id={id("priceMin")}
          name="priceMin"
          type="number"
          inputMode="numeric"
          defaultValue={current.priceMin ?? ""}
          placeholder="100000000"
          className={inputClasses}
        />
      </FormField>
      <FormField label="Harga maks (Rp)" name="priceMax" idPrefix={idPrefix}>
        <input
          id={id("priceMax")}
          name="priceMax"
          type="number"
          inputMode="numeric"
          defaultValue={current.priceMax ?? ""}
          placeholder="300000000"
          className={inputClasses}
        />
      </FormField>
      <FormField label="KM maks" name="mileageMax" idPrefix={idPrefix}>
        <input
          id={id("mileageMax")}
          name="mileageMax"
          type="number"
          inputMode="numeric"
          defaultValue={current.mileageMax ?? ""}
          placeholder="80000"
          className={inputClasses}
        />
      </FormField>
      <FormField label="Urutkan" name="sort" idPrefix={idPrefix}>
        <select id={id("sort")} name="sort" defaultValue={current.sort} className={inputClasses}>
          {SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {sortLabels[option]}
            </option>
          ))}
        </select>
      </FormField>
      <div className="flex items-center gap-4">
        <Button type="submit">Terapkan</Button>
        <Link href="/" className={buttonClasses("ghost")}>
          Reset
        </Link>
      </div>
    </div>
  );
}

export function FilterControl({ makes, current }: { makes: string[]; current: ListingQuery }) {
  return (
    <>
      <details className="rounded-md bg-white p-4 md:hidden">
        <summary className="cursor-pointer rounded-md text-sm font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-ink">
          Filter & urutkan
        </summary>
        <form method="get" action="/" className="mt-4">
          <Fields makes={makes} current={current} idPrefix="m-" />
        </form>
      </details>
      <form method="get" action="/" className="hidden rounded-md bg-white p-4 md:block">
        <p className="mb-4 text-sm font-semibold text-ink">Filter & urutkan</p>
        <Fields makes={makes} current={current} idPrefix="d-" />
      </form>
    </>
  );
}
