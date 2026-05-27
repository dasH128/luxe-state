"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import SearchFiltersModal, { ModalFilters } from "./SearchFiltersModal";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface HeroSectionProps {
  tHero: Dictionary["hero"];
  tTypes: Dictionary["propertyTypes"];
  tModal: Dictionary["filtersModal"];
}

export default function HeroSection({ tHero, tTypes, tModal }: HeroSectionProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  // "All" means no type filter active — we compare against the translated label
  // but use the English value in the URL to keep it locale-independent
  const activeTypeParam = searchParams.get("type") ?? "All";

  const QUICK_TYPES = [
    { label: tTypes.all, value: "All" },
    { label: tTypes.house, value: "House" },
    { label: tTypes.apartment, value: "Apartment" },
    { label: tTypes.villa, value: "Villa" },
    { label: tTypes.penthouse, value: "Penthouse" },
  ] as const;

  /** Set or clear the ?type= param while preserving all other params. */
  const handleTypeFilter = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1");
    if (value === "All") {
      params.delete("type");
    } else {
      params.set("type", value);
    }
    router.push(`?${params.toString()}`);
  };

  const handleApplyFilters = (filters: ModalFilters) => {
    const params = new URLSearchParams();
    params.set("page", "1");

    if (filters.location.trim()) params.set("location", filters.location.trim());
    const minRaw = filters.minPrice.replace(/,/g, "");
    const maxRaw = filters.maxPrice.replace(/,/g, "");
    if (minRaw && !isNaN(Number(minRaw))) params.set("minPrice", minRaw);
    if (maxRaw && !isNaN(Number(maxRaw))) params.set("maxPrice", maxRaw);
    if (filters.propertyType && filters.propertyType !== "Any Type") {
      params.set("type", filters.propertyType);
    }
    if (filters.bedrooms > 0) params.set("beds", String(filters.bedrooms));
    if (filters.bathrooms > 0) params.set("baths", String(filters.bathrooms));

    router.push(`?${params.toString()}`);
    setFiltersOpen(false);
  };

  return (
    <>
      <section className="py-12 md:py-20">
        <div className="max-w-3xl mx-auto text-center space-y-10">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-on-surface leading-tight">
            {tHero.findYour}{" "}
            <span className="relative inline-block">
              <span className="relative z-10 font-semibold italic text-primary">
                {tHero.sanctuary}
              </span>
              <span className="absolute bottom-1 left-0 w-full h-4 bg-primary-container -rotate-1 z-0" />
            </span>
            .
          </h1>

          {/* Search bar */}
          <div className="relative group max-w-2xl mx-auto">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-on-surface-variant text-2xl">
                search
              </span>
            </div>
            <input
              className="block w-full pl-14 pr-32 py-5 rounded-full border-none bg-surface-container-high text-on-surface placeholder-on-surface-variant/60 focus:ring-2 focus:ring-primary focus:bg-surface-container-highest transition-all text-lg"
              placeholder={tHero.searchPlaceholder}
              type="text"
            />
            <button className="absolute inset-y-2 right-2 px-8 bg-primary hover:bg-primary/90 text-on-primary font-medium rounded-full transition-all flex items-center justify-center">
              {tHero.search}
            </button>
          </div>

          {/* Quick type filters + Filters button */}
          <div className="flex items-center justify-center gap-3 overflow-x-auto hide-scroll py-2 px-4">
            {QUICK_TYPES.map(({ label, value }) => {
              const isActive = activeTypeParam === value;
              return (
                <button
                  key={value}
                  onClick={() => handleTypeFilter(value)}
                  className={`whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                    isActive
                      ? "bg-secondary text-on-primary shadow-sm"
                      : "bg-surface-container-high text-on-surface-variant border border-outline/10 hover:bg-surface-container-highest"
                  }`}
                >
                  {label}
                </button>
              );
            })}

            <div className="w-px h-6 bg-outline/20 mx-2" />

            <button
              onClick={() => setFiltersOpen(true)}
              className="whitespace-nowrap flex items-center gap-2 px-5 py-2.5 rounded-full text-on-surface font-medium text-sm bg-surface-container-high hover:bg-surface-container-highest transition-colors"
            >
              <span className="material-symbols-outlined text-lg">tune</span>
              {tHero.filters}
            </button>
          </div>
        </div>
      </section>

      {filtersOpen && (
        <SearchFiltersModal
          t={tModal}
          onClose={() => setFiltersOpen(false)}
          onApply={handleApplyFilters}
        />
      )}
    </>
  );
}
