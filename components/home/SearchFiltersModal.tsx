"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export interface ModalFilters {
  location: string;
  minPrice: string;
  maxPrice: string;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
}

interface SearchFiltersModalProps {
  t: Dictionary["filtersModal"];
  onClose: () => void;
  /** Called when the user presses "Show homes". Receives current filter values. */
  onApply: (filters: ModalFilters) => void;
}

export default function SearchFiltersModal({
  t,
  onClose,
  onApply,
}: SearchFiltersModalProps) {
  const [location, setLocation] = useState("");
  const [minPrice, setMinPrice] = useState("1,200,000");
  const [maxPrice, setMaxPrice] = useState("4,500,000");
  const [propertyType, setPropertyType] = useState("Any Type");
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(2);
  const [selectedAmenities, setSelectedAmenities] = useState<Set<string>>(
    new Set(["pool", "wifi"])
  );

  // Build amenity list from translated labels
  const AMENITIES = [
    { id: "pool", icon: "pool", label: t.amenities.pool },
    { id: "gym", icon: "fitness_center", label: t.amenities.gym },
    { id: "parking", icon: "local_parking", label: t.amenities.parking },
    { id: "ac", icon: "ac_unit", label: t.amenities.ac },
    { id: "wifi", icon: "wifi", label: t.amenities.wifi },
    { id: "patio", icon: "deck", label: t.amenities.patio },
  ] as const;

  // Close on Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const toggleAmenity = (id: string) => {
    setSelectedAmenities((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearAll = () => {
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setPropertyType("Any Type");
    setBedrooms(0);
    setBathrooms(0);
    setSelectedAmenities(new Set());
  };

  const handleApply = () => {
    onApply({ location, minPrice, maxPrice, propertyType, bedrooms, bathrooms });
  };

  const priceLabel =
    minPrice || maxPrice
      ? `$${minPrice || "–"} – $${maxPrice || "–"}`
      : t.anyPrice;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-on-surface/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal container */}
      <main className="relative z-10 w-full max-w-2xl bg-surface-container-high rounded-3xl overflow-hidden flex flex-col max-h-[90vh] shadow-xl">

        {/* ── Header ── */}
        <header className="px-6 py-4 flex justify-between items-center bg-surface-container-high sticky top-0 z-30">
          <h1 className="text-xl font-medium text-on-surface">{t.title}</h1>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-on-surface/5 transition-colors text-on-surface-variant"
            aria-label={t.closeLabel}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>

        {/* ── Scrollable body ── */}
        <div className="flex-1 overflow-y-auto hide-scroll p-6 space-y-8">

          {/* 1 · Location */}
          <section>
            <label className="block text-sm font-medium text-on-surface-variant mb-3">
              {t.location}
            </label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-4 top-3 text-on-surface-variant group-focus-within:text-primary transition-colors">
                location_on
              </span>
              <input
                className="w-full pl-12 pr-4 py-3 bg-surface-container-low border-0 rounded-xl text-on-surface placeholder:text-on-surface-variant/60 focus:ring-2 focus:ring-primary focus:bg-surface-container-highest transition-all outline-none"
                placeholder={t.locationPlaceholder}
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </section>

          {/* 2 · Price Range */}
          <section>
            <div className="flex justify-between items-end mb-4">
              <label className="block text-sm font-medium text-on-surface-variant">
                {t.priceRange}
              </label>
              <span className="text-sm font-semibold text-primary">{priceLabel}</span>
            </div>

            {/* Visual dual-handle track */}
            <div className="relative h-10 flex items-center mb-6 px-2">
              <div className="absolute inset-x-2 h-1 bg-primary-container rounded-full">
                <div className="h-full bg-primary rounded-full w-1/3 ml-[20%]" />
              </div>
              <div className="absolute left-[20%] w-5 h-5 bg-primary rounded-full shadow-sm cursor-pointer hover:ring-8 hover:ring-primary/10 transition-all -translate-x-1/2 z-10" />
              <div className="absolute left-[53%] w-5 h-5 bg-primary rounded-full shadow-sm cursor-pointer hover:ring-8 hover:ring-primary/10 transition-all -translate-x-1/2 z-10" />
            </div>

            {/* Price text inputs */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-surface-container-low p-3 rounded-xl border border-outline/30 focus-within:border-primary transition-colors">
                <label className="block text-[11px] text-on-surface-variant font-medium mb-1">
                  {t.minPrice}
                </label>
                <div className="flex items-center">
                  <span className="text-on-surface-variant mr-1">$</span>
                  <input
                    className="w-full bg-transparent border-0 p-0 text-on-surface font-medium focus:ring-0 text-sm outline-none"
                    type="text"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />
                </div>
              </div>
              <div className="bg-surface-container-low p-3 rounded-xl border border-outline/30 focus-within:border-primary transition-colors">
                <label className="block text-[11px] text-on-surface-variant font-medium mb-1">
                  {t.maxPrice}
                </label>
                <div className="flex items-center">
                  <span className="text-on-surface-variant mr-1">$</span>
                  <input
                    className="w-full bg-transparent border-0 p-0 text-on-surface font-medium focus:ring-0 text-sm outline-none"
                    type="text"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 3 · Property Details */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">

            {/* Property Type */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-on-surface-variant">
                {t.propertyType}
              </label>
              <div className="relative">
                <select
                  className="w-full bg-surface-container-low border-0 rounded-xl py-3 pl-4 pr-10 text-on-surface appearance-none focus:ring-2 focus:ring-primary cursor-pointer outline-none"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                >
                  <option value="Any Type">{t.anyType}</option>
                  <option value="House">{t.house}</option>
                  <option value="Apartment">{t.apartment}</option>
                  <option value="Condo">{t.condo}</option>
                  <option value="Townhouse">{t.townhouse}</option>
                </select>
                <span className="material-symbols-outlined absolute right-3 top-3 text-on-surface-variant pointer-events-none">
                  expand_more
                </span>
              </div>
            </div>

            {/* Bedrooms & Bathrooms */}
            <div className="space-y-4">
              {/* Beds */}
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-on-surface">{t.bedrooms}</span>
                <div className="flex items-center space-x-3 bg-primary-container/30 rounded-full p-1 border border-outline/30">
                  <button
                    onClick={() => setBedrooms((n) => Math.max(0, n - 1))}
                    className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
                    aria-label="Decrease bedrooms"
                  >
                    <span className="material-symbols-outlined text-lg">remove</span>
                  </button>
                  <span className="text-sm font-semibold w-4 text-center">
                    {bedrooms > 0 ? `${bedrooms}+` : "0"}
                  </span>
                  <button
                    onClick={() => setBedrooms((n) => n + 1)}
                    className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center hover:opacity-90 transition-colors"
                    aria-label="Increase bedrooms"
                  >
                    <span className="material-symbols-outlined text-lg">add</span>
                  </button>
                </div>
              </div>

              {/* Baths */}
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-on-surface">{t.bathrooms}</span>
                <div className="flex items-center space-x-3 bg-primary-container/30 rounded-full p-1 border border-outline/30">
                  <button
                    onClick={() => setBathrooms((n) => Math.max(0, n - 1))}
                    className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
                    aria-label="Decrease bathrooms"
                  >
                    <span className="material-symbols-outlined text-lg">remove</span>
                  </button>
                  <span className="text-sm font-semibold w-4 text-center">
                    {bathrooms > 0 ? `${bathrooms}+` : "0"}
                  </span>
                  <button
                    onClick={() => setBathrooms((n) => n + 1)}
                    className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center hover:opacity-90 transition-colors"
                    aria-label="Increase bathrooms"
                  >
                    <span className="material-symbols-outlined text-lg">add</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 4 · Amenities */}
          <section>
            <label className="block text-sm font-medium text-on-surface-variant mb-4">
              {t.amenitiesFeatures}
            </label>
            <div className="flex flex-wrap gap-2">
              {AMENITIES.map(({ id, icon, label }) => {
                const active = selectedAmenities.has(id);
                return (
                  <button
                    key={id}
                    onClick={() => toggleAmenity(id)}
                    className={`h-9 px-4 rounded-full border text-sm flex items-center gap-2 transition-all ${
                      active
                        ? "border-primary bg-primary-container text-on-primary-container font-medium hover:brightness-95"
                        : "border-outline text-on-surface-variant hover:bg-on-surface/5"
                    }`}
                  >
                    <span className="material-symbols-outlined text-lg">{icon}</span>
                    {label}
                    {active && (
                      <span className="material-symbols-outlined text-sm ml-1">check</span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

        </div>

        {/* ── Footer ── */}
        <footer className="bg-surface-container-high border-t border-outline/20 px-6 py-5 sticky bottom-0 z-30 flex items-center justify-between">
          <button
            onClick={clearAll}
            className="text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors"
          >
            {t.clearAll}
          </button>
          <button
            onClick={handleApply}
            className="bg-primary hover:brightness-110 text-on-primary px-8 h-12 rounded-full font-medium shadow-sm transition-all flex items-center gap-2 active:scale-95"
          >
            {t.showHomes}
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </button>
        </footer>

      </main>
    </div>
  );
}
