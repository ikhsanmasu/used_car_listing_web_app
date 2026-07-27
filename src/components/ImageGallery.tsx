"use client";

import { useState } from "react";

type GalleryImage = { url: string; alt: string };

export function ImageGallery({ images }: { images: GalleryImage[] }) {
  const [selected, setSelected] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center bg-surface">
        <span className="text-sm text-ink-muted">Foto belum diunggah</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Main image — full bleed, no radius */}
      <div className="bg-surface">
        <img
          src={images[selected].url}
          alt={images[selected].alt}
          className="aspect-[4/3] w-full object-cover"
        />
      </div>

      {/* Thumbnail strip — only if more than one image */}
      {images.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((img, index) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setSelected(index)}
              className={`shrink-0 overflow-hidden rounded-md border-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 ${
                index === selected ? "border-ink" : "border-transparent"
              }`}
            >
              <img
                src={img.url}
                alt={img.alt}
                className="h-16 w-24 object-cover sm:h-20 sm:w-32"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
