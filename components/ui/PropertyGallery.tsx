"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface ImageItem {
  url: string;
  alt: string;
}

interface PropertyGalleryProps {
  images: ImageItem[];
  featuredBadgeText?: string;
  isNewArrival?: boolean;
  t: Dictionary["gallery"];
}

export default function PropertyGallery({
  images,
  featuredBadgeText,
  isNewArrival,
  t,
}: PropertyGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  if (!images || images.length === 0) return null;

  const activeImage = images[activeIndex];

  const handlePrev = () =>
    setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));

  const handleNext = () =>
    setActiveIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));

  // Build the "Photo X of Y" label from the template string
  const photoCountLabel = t.photoCount
    .replace("{index}", String(activeIndex + 1))
    .replace("{total}", String(images.length));

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative aspect-16/10 overflow-hidden rounded-lg bg-surface-container-low">
        <img
          alt={activeImage.alt}
          className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
          src={activeImage.url}
        />

        {/* Badges */}
        <div className="absolute top-4 left-4 flex gap-2">
          {featuredBadgeText && (
            <span className="bg-primary-container text-on-primary-container text-[11px] font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
              {featuredBadgeText}
            </span>
          )}
          {isNewArrival && (
            <span className="bg-surface/90 backdrop-blur text-on-surface text-[11px] font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
              {t.new}
            </span>
          )}
        </div>

        {/* View All Photos */}
        <button
          onClick={() => setIsLightboxOpen(true)}
          className="absolute bottom-4 right-4 bg-surface/90 hover:bg-surface text-on-surface px-4 py-2 rounded-full text-sm font-medium shadow-md backdrop-blur transition-all flex items-center gap-2 cursor-pointer z-10"
        >
          <span className="material-symbols-outlined text-base">grid_view</span>
          {t.viewAllPhotos}
        </button>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-4 overflow-x-auto hide-scroll pb-2 snap-x">
          {images.map((img, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`shrink-0 w-36 md:w-48 aspect-4/3 rounded-md overflow-hidden cursor-pointer transition-opacity snap-start focus:outline-none ${
                index === activeIndex
                  ? "ring-2 ring-primary ring-offset-2 ring-offset-background opacity-100"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <img alt={img.alt} className="w-full h-full object-cover" src={img.url} />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-100 bg-black/95 flex flex-col justify-between p-4 md:p-8">
          {/* Topbar */}
          <div className="flex justify-between items-center text-white">
            <span className="font-medium text-sm md:text-base">{photoCountLabel}</span>
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {/* Main Image */}
          <div className="flex-1 flex items-center justify-center relative my-4">
            <button
              onClick={handlePrev}
              className="absolute left-2 md:left-4 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer z-10"
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>

            <img
              alt={activeImage.alt}
              className="max-h-[75vh] max-w-[85vw] object-contain rounded-lg select-none"
              src={activeImage.url}
            />

            <button
              onClick={handleNext}
              className="absolute right-2 md:right-4 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer z-10"
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>

          {/* Thumbnail Bar */}
          <div className="max-w-4xl mx-auto w-full overflow-x-auto hide-scroll flex gap-2 justify-center pb-2">
            {images.map((img, index) => (
              <button
                key={index}
                onClick={() => setActiveIndex(index)}
                className={`shrink-0 w-16 md:w-20 aspect-4/3 rounded overflow-hidden cursor-pointer transition-all border-2 ${
                  index === activeIndex
                    ? "border-primary scale-105"
                    : "border-transparent opacity-50 hover:opacity-100"
                }`}
              >
                <img alt={img.alt} className="w-full h-full object-cover" src={img.url} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
