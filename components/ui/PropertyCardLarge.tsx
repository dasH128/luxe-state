"use client";

import { Property } from "@/data/mockProperties";
import Link from "next/link";

interface PropertyCardLargeProps {
  property: Property;
}

export default function PropertyCardLarge({ property }: PropertyCardLargeProps) {
  // Format price
  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(property.price);

  return (
    <Link href={`/propiedades/${property.id}`} className="block">
      <div className="group relative rounded-lg overflow-hidden bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer">
        <div className="aspect-[16/10] w-full overflow-hidden relative">
          <img
            alt={property.imageAlt}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            data-alt={property.imageAlt}
            src={property.imageUrl}
          />
          {property.featuredBadgeText && (
            <div
              className={`absolute top-4 left-4 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest relative z-10 ${
                property.isNewArrival
                  ? "bg-tertiary-container text-white"
                  : "bg-primary-container text-on-primary-container"
              }`}
            >
              {property.featuredBadgeText}
            </div>
          )}
          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-primary hover:bg-primary hover:text-on-primary transition-all relative z-10"
          >
            <span className="material-symbols-outlined">favorite</span>
          </button>
        </div>
        <div className="p-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-2xl font-medium text-on-surface group-hover:text-primary transition-colors">
                {property.title}
              </h3>
              <p className="text-on-surface-variant text-sm flex items-center gap-1.5 mt-2">
                <span className="material-symbols-outlined text-lg text-primary">
                  location_on
                </span>{" "}
                {property.address}
              </p>
            </div>
            <span className="text-2xl font-bold text-primary">
              {formattedPrice}
              {property.priceFormat === "per_month" && (
                <span className="text-sm font-normal opacity-70">/mo</span>
              )}
            </span>
          </div>
          <div className="flex items-center gap-8 mt-8 pt-6 border-t border-outline/10">
            <div className="flex items-center gap-2.5 text-on-surface-variant text-sm">
              <span className="material-symbols-outlined text-xl">bed</span>{" "}
              {property.bedrooms} Beds
            </div>
            <div className="flex items-center gap-2.5 text-on-surface-variant text-sm">
              <span className="material-symbols-outlined text-xl">bathtub</span>{" "}
              {property.bathrooms} Baths
            </div>
            <div className="flex items-center gap-2.5 text-on-surface-variant text-sm">
              <span className="material-symbols-outlined text-xl">
                square_foot
              </span>{" "}
              {property.area.toLocaleString("en-US")} m²
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
