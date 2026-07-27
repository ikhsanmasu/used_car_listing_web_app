"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { Listing, ListingImage } from "@prisma/client";
import { createListingAction, updateListingAction, type FormState } from "./actions";
import { Button, buttonClasses } from "@/components/Button";
import { FormField, inputClasses } from "@/components/FormField";
import { ImageUploader } from "@/components/ImageUploader";

const initialState: FormState = {};

type ListingWithImages = Listing & { images: ListingImage[] };

export function ListingForm({ listing }: { listing?: ListingWithImages }) {
  const action = listing ? updateListingAction.bind(null, listing.id) : createListingAction;
  const [state, formAction, pending] = useActionState(action, initialState);
  const errorFor = (name: string) => state.fieldErrors?.[name]?.[0];

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <p role="alert" className="rounded-md bg-sold-bg p-4 text-sm text-sold-ink">
          {state.error}
        </p>
      ) : null}
      <FormField label="Merek" name="make" error={errorFor("make")}>
        <input
          id="make"
          name="make"
          type="text"
          required
          defaultValue={listing?.make ?? ""}
          placeholder="Toyota"
          className={inputClasses}
        />
      </FormField>
      <FormField label="Model" name="model" error={errorFor("model")}>
        <input
          id="model"
          name="model"
          type="text"
          required
          defaultValue={listing?.model ?? ""}
          placeholder="Avanza 1.3 G MT"
          className={inputClasses}
        />
      </FormField>
      <FormField label="Tahun" name="year" error={errorFor("year")}>
        <input
          id="year"
          name="year"
          type="number"
          inputMode="numeric"
          required
          defaultValue={listing?.year ?? ""}
          placeholder="2019"
          className={inputClasses}
        />
      </FormField>
      <FormField label="Kilometer" name="mileageKm" error={errorFor("mileageKm")}>
        <input
          id="mileageKm"
          name="mileageKm"
          type="number"
          inputMode="numeric"
          required
          defaultValue={listing?.mileageKm ?? ""}
          placeholder="45000"
          className={inputClasses}
        />
      </FormField>
      <FormField label="Harga (Rp)" name="priceIdr" error={errorFor("priceIdr")}>
        <input
          id="priceIdr"
          name="priceIdr"
          type="number"
          inputMode="numeric"
          required
          defaultValue={listing?.priceIdr ?? ""}
          placeholder="155000000"
          className={inputClasses}
        />
      </FormField>
      <FormField label="Transmisi" name="transmission" error={errorFor("transmission")}>
        <select
          id="transmission"
          name="transmission"
          required
          defaultValue={listing?.transmission ?? "Manual"}
          className={inputClasses}
        >
          <option value="Manual">Manual</option>
          <option value="Automatic">Automatic</option>
        </select>
      </FormField>
      <FormField label="Bahan bakar" name="fuelType" error={errorFor("fuelType")}>
        <select
          id="fuelType"
          name="fuelType"
          required
          defaultValue={listing?.fuelType ?? "Bensin"}
          className={inputClasses}
        >
          <option value="Bensin">Bensin</option>
          <option value="Diesel">Diesel</option>
          <option value="Hybrid">Hybrid</option>
          <option value="Listrik">Listrik</option>
        </select>
      </FormField>
      <FormField label="Lokasi" name="location" error={errorFor("location")}>
        <input
          id="location"
          name="location"
          type="text"
          required
          defaultValue={listing?.location ?? ""}
          placeholder="Jakarta Selatan"
          className={inputClasses}
        />
      </FormField>
      <FormField label="Plat nomor" name="plate" error={errorFor("plate")}>
        <input
          id="plate"
          name="plate"
          type="text"
          defaultValue={listing?.plate ?? ""}
          placeholder="B 1234 XYZ"
          className={inputClasses}
        />
      </FormField>
      <FormField label="Warna" name="color" error={errorFor("color")}>
        <input
          id="color"
          name="color"
          type="text"
          defaultValue={listing?.color ?? ""}
          placeholder="Silver"
          className={inputClasses}
        />
      </FormField>
      <FormField label="Kapasitas mesin (cc)" name="engineCc" error={errorFor("engineCc")}>
        <input
          id="engineCc"
          name="engineCc"
          type="number"
          inputMode="numeric"
          defaultValue={listing?.engineCc ? String(listing.engineCc) : ""}
          placeholder="1500"
          className={inputClasses}
        />
      </FormField>
      <FormField label="Pemilik ke" name="ownerCount" error={errorFor("ownerCount")}>
        <select
          id="ownerCount"
          name="ownerCount"
          defaultValue={listing?.ownerCount ?? 0}
          className={inputClasses}
        >
          <option value="0">—</option>
          <option value="1">1 (Pertama)</option>
          <option value="2">2 (Kedua)</option>
          <option value="3">3+</option>
        </select>
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Pajak (bulan)" name="taxMonth" error={errorFor("taxMonth")}>
          <select
            id="taxMonth"
            name="taxMonth"
            defaultValue={listing?.taxMonth ?? 0}
            className={inputClasses}
          >
            <option value="0">—</option>
            {["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"].map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Pajak (tahun)" name="taxYear" error={errorFor("taxYear")}>
          <input
            id="taxYear"
            name="taxYear"
            type="number"
            inputMode="numeric"
            defaultValue={listing?.taxYear ? String(listing.taxYear) : ""}
            placeholder="2027"
            className={inputClasses}
          />
        </FormField>
      </div>
      <ImageUploader
        existingImages={listing?.images ?? []}
      />
      <FormField label="Deskripsi" name="description" error={errorFor("description")}>
        <textarea
          id="description"
          name="description"
          required
          rows={5}
          defaultValue={listing?.description ?? ""}
          placeholder="Kondisi, riwayat servis, kelengkapan surat…"
          className={inputClasses}
        />
      </FormField>
      <div className="flex gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan"}
        </Button>
        <Link href="/admin" className={buttonClasses("secondary")}>
          Batal
        </Link>
      </div>
    </form>
  );
}
