import Link from "next/link";
import { SORT_OPTIONS, type ListingQuery, type SortOption } from "@/schemas/listing-query";
import { Button, buttonClasses } from "./Button";
import { inputClasses } from "./FormField";

const sortLabels: Record<SortOption, string> = {
  newest: "Terbaru",
  "price-asc": "Harga termurah",
  "price-desc": "Harga termahal",
  "mileage-asc": "KM terendah",
  "year-desc": "Tahun terbaru",
};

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
    <div className="space-y-5">
      <div>
        <label htmlFor={id("search")} className="mb-1 block text-xs text-steel uppercase tracking-wider font-semibold">
          Cari (merek/model)
        </label>
        <input
          id={id("search")}
          name="search"
          type="text"
          defaultValue={current.search}
          placeholder="cth: toyota avanza"
          className={inputClasses}
        />
      </div>
      <div>
        <label htmlFor={id("make")} className="mb-1 block text-xs text-steel uppercase tracking-wider font-semibold">
          Merek
        </label>
        <select id={id("make")} name="make" defaultValue={current.make ?? ""} className={inputClasses}>
          <option value="">Semua merek</option>
          {makes.map((make) => (
            <option key={make} value={make}>
              {make}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor={id("yearMin")} className="mb-1 block text-xs text-steel uppercase tracking-wider font-semibold">
            Tahun min
          </label>
          <input
            id={id("yearMin")}
            name="yearMin"
            type="number"
            inputMode="numeric"
            defaultValue={current.yearMin ?? ""}
            placeholder="2015"
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor={id("yearMax")} className="mb-1 block text-xs text-steel uppercase tracking-wider font-semibold">
            Tahun maks
          </label>
          <input
            id={id("yearMax")}
            name="yearMax"
            type="number"
            inputMode="numeric"
            defaultValue={current.yearMax ?? ""}
            placeholder="2022"
            className={inputClasses}
          />
        </div>
      </div>
      <div>
        <label htmlFor={id("priceMin")} className="mb-1 block text-xs text-steel uppercase tracking-wider font-semibold">
          Harga min (Rp)
        </label>
        <input
          id={id("priceMin")}
          name="priceMin"
          type="number"
          inputMode="numeric"
          defaultValue={current.priceMin ?? ""}
          placeholder="100000000"
          className={inputClasses}
        />
      </div>
      <div>
        <label htmlFor={id("priceMax")} className="mb-1 block text-xs text-steel uppercase tracking-wider font-semibold">
          Harga maks (Rp)
        </label>
        <input
          id={id("priceMax")}
          name="priceMax"
          type="number"
          inputMode="numeric"
          defaultValue={current.priceMax ?? ""}
          placeholder="300000000"
          className={inputClasses}
        />
      </div>
      <div>
        <label htmlFor={id("mileageMax")} className="mb-1 block text-xs text-steel uppercase tracking-wider font-semibold">
          KM maks
        </label>
        <input
          id={id("mileageMax")}
          name="mileageMax"
          type="number"
          inputMode="numeric"
          defaultValue={current.mileageMax ?? ""}
          placeholder="80000"
          className={inputClasses}
        />
      </div>
      <div>
        <label htmlFor={id("sort")} className="mb-1 block text-xs text-steel uppercase tracking-wider font-semibold">
          Urutkan
        </label>
        <select id={id("sort")} name="sort" defaultValue={current.sort} className={inputClasses}>
          {SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {sortLabels[option]}
            </option>
          ))}
        </select>
      </div>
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
      <details className="bg-surface p-4 md:hidden">
        <summary className="cursor-pointer text-sm font-semibold text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink">
          Filter & urutkan
        </summary>
        <form method="get" action="/" className="mt-4">
          <Fields makes={makes} current={current} idPrefix="m-" />
        </form>
      </details>
      <form method="get" action="/" className="hidden bg-surface p-4 md:block">
        <p className="mb-4 text-sm font-semibold text-ink">Filter & urutkan</p>
        <Fields makes={makes} current={current} idPrefix="d-" />
      </form>
    </>
  );
}
