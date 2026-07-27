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

export function FilterBar({ makes, current }: { makes: string[]; current: ListingQuery }) {
  return (
    <form
      method="get"
      action="/"
      className="space-y-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <FormField label="Cari (merek/model)" name="search">
          <input
            id="search"
            name="search"
            type="text"
            defaultValue={current.search}
            placeholder="cth: toyota avanza"
            className={inputClasses}
          />
        </FormField>
        <FormField label="Merek" name="make">
          <select id="make" name="make" defaultValue={current.make ?? ""} className={inputClasses}>
            <option value="">Semua merek</option>
            {makes.map((make) => (
              <option key={make} value={make}>
                {make}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Tahun min" name="yearMin">
          <input
            id="yearMin"
            name="yearMin"
            type="number"
            inputMode="numeric"
            defaultValue={current.yearMin ?? ""}
            placeholder="2015"
            className={inputClasses}
          />
        </FormField>
        <FormField label="Tahun maks" name="yearMax">
          <input
            id="yearMax"
            name="yearMax"
            type="number"
            inputMode="numeric"
            defaultValue={current.yearMax ?? ""}
            placeholder="2022"
            className={inputClasses}
          />
        </FormField>
        <FormField label="Harga min (Rp)" name="priceMin">
          <input
            id="priceMin"
            name="priceMin"
            type="number"
            inputMode="numeric"
            defaultValue={current.priceMin ?? ""}
            placeholder="100000000"
            className={inputClasses}
          />
        </FormField>
        <FormField label="Harga maks (Rp)" name="priceMax">
          <input
            id="priceMax"
            name="priceMax"
            type="number"
            inputMode="numeric"
            defaultValue={current.priceMax ?? ""}
            placeholder="300000000"
            className={inputClasses}
          />
        </FormField>
        <FormField label="KM maks" name="mileageMax">
          <input
            id="mileageMax"
            name="mileageMax"
            type="number"
            inputMode="numeric"
            defaultValue={current.mileageMax ?? ""}
            placeholder="80000"
            className={inputClasses}
          />
        </FormField>
        <FormField label="Urutkan" name="sort">
          <select id="sort" name="sort" defaultValue={current.sort} className={inputClasses}>
            {SORT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {sortLabels[option]}
              </option>
            ))}
          </select>
        </FormField>
      </div>
      <div className="flex gap-4">
        <Button type="submit">Terapkan</Button>
        <Link href="/" className={buttonClasses("secondary")}>
          Reset
        </Link>
      </div>
    </form>
  );
}
