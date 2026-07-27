"use client";

import { useCallback, useRef, useState } from "react";

type ExistingImage = { id: string; url: string };

export function ImageUploader({
  existingImages = [],
  name = "images",
}: {
  existingImages?: ExistingImage[];
  name?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dtRef = useRef<DataTransfer | null>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());
  const [isDragging, setIsDragging] = useState(false);

  function ensureDT(): DataTransfer {
    if (!dtRef.current) dtRef.current = new DataTransfer();
    return dtRef.current;
  }

  const syncInput = useCallback(() => {
    if (inputRef.current && dtRef.current) {
      inputRef.current.files = dtRef.current.files;
    }
  }, []);

  const addFiles = useCallback(
    (newFiles: FileList | File[]) => {
      const imageFiles = Array.from(newFiles).filter((f) => f.type.startsWith("image/"));
      if (imageFiles.length === 0) return;
      const dt = ensureDT();
      for (const f of imageFiles) dt.items.add(f);
      syncInput();
      setPreviews((prev) => [...prev, ...imageFiles.map((f) => URL.createObjectURL(f))]);
    },
    [syncInput]
  );

  const removeNewFile = useCallback(
    (index: number) => {
      URL.revokeObjectURL(previews[index]);
      const current = dtRef.current;
      if (!current) return;
      // Rebuild DataTransfer without the removed file
      const next = new DataTransfer();
      for (let i = 0; i < current.files.length; i++) {
        if (i !== index) next.items.add(current.files[i]);
      }
      dtRef.current = next;
      syncInput();
      setPreviews((prev) => prev.filter((_, i) => i !== index));
    },
    [previews, syncInput]
  );

  const removeExisting = useCallback((id: string) => {
    setRemovedIds((prev) => new Set(prev).add(id));
  }, []);

  const keepImages = existingImages.filter((img) => !removedIds.has(img.id));

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-ink">Gambar</label>

      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files.length > 0) addFiles(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed p-6 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 ${
          isDragging
            ? "border-ink bg-surface"
            : "border-border hover:border-ink"
        }`}
      >
        <p className="text-sm text-ink-muted">
          Seret gambar ke sini atau <span className="font-semibold text-ink">klik untuk unggah</span>
        </p>
        <p className="mt-1 text-xs text-ink-muted">JPEG, PNG, WebP — maks 5MB per file</p>
      </div>

      <input
        ref={inputRef}
        type="file"
        name={name}
        multiple
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) addFiles(e.target.files);
        }}
      />

      {/* Preview grid */}
      {(keepImages.length > 0 || previews.length > 0) ? (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {/* Existing images that aren't removed */}
          {keepImages.map((img) => (
            <div key={img.id} className="group relative aspect-[4/3] overflow-hidden rounded-md border border-border bg-surface">
              <img
                src={img.url}
                alt=""
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeExisting(img.id)}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-paper text-xs opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                aria-label="Hapus gambar"
              >
                ✕
              </button>
            </div>
          ))}
          {/* New file previews */}
          {previews.map((url, index) => (
            <div key={url} className="group relative aspect-[4/3] overflow-hidden rounded-md border border-border bg-surface">
              <img
                src={url}
                alt=""
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeNewFile(index)}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-paper text-xs opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                aria-label="Hapus gambar"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-ink-muted">Belum ada gambar yang diunggah.</p>
      )}

      {/* Hidden inputs for existing image tracking */}
      {keepImages.map((img) => (
        <input key={img.id} type="hidden" name="keepImageIds" value={img.id} />
      ))}
      {Array.from(removedIds).map((id) => (
        <input key={`removed-${id}`} type="hidden" name="removeImageIds" value={id} />
      ))}
    </div>
  );
}
