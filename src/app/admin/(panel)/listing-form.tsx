"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { Listing } from "@prisma/client";
import { createListingAction, updateListingAction, type FormState } from "./actions";
import { Button, buttonClasses } from "@/components/Button";
import { FormField, inputClasses } from "@/components/FormField";

const initialState: FormState = {};

export function ListingForm({ listing }: { listing?: Listing }) {
  const action = listing ? updateListingAction.bind(null, listing.id) : createListingAction;
  const [state, formAction, pending] = useActionState(action, initialState);
  const errorFor = (name: string) => state.fieldErrors?.[name]?.[0];

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <p role="alert" className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800">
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
      <FormField label="URL Gambar (opsional)" name="imageUrl" error={errorFor("imageUrl")}>
        <input
          id="imageUrl"
          name="imageUrl"
          type="text"
          defaultValue={listing?.imageUrl ?? ""}
          placeholder="https://… atau /images/cars/avanza.svg"
          className={inputClasses}
        />
      </FormField>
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
