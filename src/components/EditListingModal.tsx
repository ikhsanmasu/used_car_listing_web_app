"use client";

import { useActionState, useState } from "react";
import type { Listing, ListingImage } from "@prisma/client";
import type { FormState } from "@/app/admin/(panel)/actions";
import { Button } from "@/components/Button";
import { FormField, inputClasses } from "@/components/FormField";
import { ImageUploader } from "@/components/ImageUploader";

type ListingWithImages = Listing & { images: ListingImage[] };

const initialState: FormState = {};

export function EditListingModal({
  listing,
  updateAction,
}: {
  listing: ListingWithImages;
  updateAction: (id: string, _prev: FormState, formData: FormData) => Promise<FormState>;
}) {
  const [open, setOpen] = useState(false);
  const action = updateAction.bind(null, listing.id);
  const [state, formAction, pending] = useActionState(action, initialState);
  const errorFor = (name: string) => state.fieldErrors?.[name]?.[0];

  return (
    <>
      {/* Trigger — pencil icon */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Ubah"
        className="inline-flex items-center justify-center rounded-md p-1.5 text-ink-muted hover:bg-surface hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Ubah">
          <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
        </svg>
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto pt-[5vh] bg-ink/60 p-4">
          <div className="w-full max-w-lg space-y-4 rounded-md bg-paper p-6 shadow-[0_8px_24px_rgba(28,26,24,0.15)]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl italic text-ink">Ubah Listing</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-ink-muted hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form action={formAction} className="space-y-3">
              {state.error ? (
                <p role="alert" className="rounded-md bg-clay-light p-3 text-sm text-clay">
                  {state.error}
                </p>
              ) : null}

              <div className="grid grid-cols-2 gap-3">
                <FormField label="Merek" name="make" required error={errorFor("make")}>
                  <input id="make" name="make" type="text" required defaultValue={listing.make} placeholder="Toyota" className={inputClasses} />
                </FormField>
                <FormField label="Model" name="model" required error={errorFor("model")}>
                  <input id="model" name="model" type="text" required defaultValue={listing.model} placeholder="Avanza 1.3 G" className={inputClasses} />
                </FormField>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <FormField label="Tahun" name="year" required error={errorFor("year")}>
                  <input id="year" name="year" type="number" inputMode="numeric" required defaultValue={listing.year} placeholder="2019" className={inputClasses} />
                </FormField>
                <FormField label="KM" name="mileageKm" required error={errorFor("mileageKm")}>
                  <input id="mileageKm" name="mileageKm" type="number" inputMode="numeric" required defaultValue={listing.mileageKm} placeholder="45000" className={inputClasses} />
                </FormField>
                <FormField label="Harga (Rp)" name="priceIdr" required error={errorFor("priceIdr")}>
                  <input id="priceIdr" name="priceIdr" type="number" inputMode="numeric" required defaultValue={listing.priceIdr} placeholder="155000000" className={inputClasses} />
                </FormField>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FormField label="Plat nomor" name="plate" error={errorFor("plate")}>
                  <input id="plate" name="plate" type="text" defaultValue={listing.plate} placeholder="B 1234 XYZ" className={inputClasses} />
                </FormField>
                <FormField label="Warna" name="color" error={errorFor("color")}>
                  <input id="color" name="color" type="text" defaultValue={listing.color} placeholder="Silver" className={inputClasses} />
                </FormField>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <FormField label="Transmisi" name="transmission" required error={errorFor("transmission")}>
                  <select id="transmission" name="transmission" required defaultValue={listing.transmission} className={inputClasses}>
                    <option value="Manual">Manual</option>
                    <option value="Automatic">Automatic</option>
                  </select>
                </FormField>
                <FormField label="Bahan bakar" name="fuelType" required error={errorFor("fuelType")}>
                  <select id="fuelType" name="fuelType" required defaultValue={listing.fuelType} className={inputClasses}>
                    <option value="Bensin">Bensin</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Listrik">Listrik</option>
                  </select>
                </FormField>
                <FormField label="Lokasi" name="location" required error={errorFor("location")}>
                  <input id="location" name="location" type="text" required defaultValue={listing.location} placeholder="Jakarta" className={inputClasses} />
                </FormField>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <FormField label="Mesin (cc)" name="engineCc" error={errorFor("engineCc")}>
                  <input id="engineCc" name="engineCc" type="number" inputMode="numeric" defaultValue={listing.engineCc || ""} placeholder="1500" className={inputClasses} />
                </FormField>
                <FormField label="Pemilik ke" name="ownerCount" error={errorFor("ownerCount")}>
                  <select id="ownerCount" name="ownerCount" defaultValue={listing.ownerCount} className={inputClasses}>
                    <option value="0">—</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3+</option>
                  </select>
                </FormField>
                <FormField label="Pajak (tahun)" name="taxYear" error={errorFor("taxYear")}>
                  <input id="taxYear" name="taxYear" type="number" inputMode="numeric" defaultValue={listing.taxYear || ""} placeholder="2027" className={inputClasses} />
                </FormField>
              </div>

              <ImageUploader
                existingImages={listing.images}
              />
              <FormField label="Deskripsi" name="description" required error={errorFor("description")}>
                <textarea id="description" name="description" required rows={3} defaultValue={listing.description} placeholder="Kondisi, riwayat servis…" className={inputClasses} />
              </FormField>

              <div className="flex gap-3 pt-1">
                <Button type="submit" disabled={pending}>
                  {pending ? "Menyimpan…" : "Simpan"}
                </Button>
                <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                  Batal
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
