"use client";

import { useParams } from "next/navigation";
import { Property } from "@/data/mockProperties";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface PropertyCardSmallProps {
  property: Property;
  t: Dictionary["propertyCard"];
}

export default function PropertyCardSmall({ property, t }: PropertyCardSmallProps) {
  const { lang } = useParams<{ lang?: string }>();
  const locale = lang ?? "en";

  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(property.price);

  return (
    <Link href={`/${locale}/propiedades/${property.id}`} className="group h-full block">
      <article className="bg-surface-container-low rounded-md overflow-hidden hover:bg-surface-container transition-all cursor-pointer h-full flex flex-col">
        <div className="relative aspect-4/3 overflow-hidden">
          <img
            alt={property.imageAlt}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            data-alt={property.imageAlt}
            src={property.imageUrl}
          />
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full text-primary hover:bg-primary hover:text-on-primary transition-all z-10"
          >
            <span className="material-symbols-outlined text-lg">favorite</span>
          </button>
          <div
            className={`absolute bottom-3 left-3 text-on-primary text-[10px] font-bold px-2.5 py-1 rounded-full tracking-widest ${
              property.status === "FOR RENT" ? "bg-primary/90" : "bg-secondary/90"
            }`}
          >
            {property.status}
          </div>
        </div>
        <div className="p-5 flex flex-col grow">
          <div className="flex justify-between items-baseline mb-2">
            <h3 className="font-bold text-xl text-on-surface">
              {formattedPrice}
              {property.priceFormat === "per_month" && (
                <span className="text-sm font-normal opacity-70">{t.perMonth}</span>
              )}
            </h3>
          </div>
          <h4 className="text-on-surface-variant font-medium truncate mb-1 group-hover:text-primary transition-colors">
            {property.title}
          </h4>
          <p className="text-on-surface-variant/70 text-xs mb-5">{property.address}</p>
          <div className="mt-auto flex items-center justify-between pt-4 border-t border-outline/10">
            <div className="flex items-center gap-1.5 text-on-surface-variant text-xs font-medium">
              <span className="material-symbols-outlined text-lg text-primary">bed</span>{" "}
              {property.bedrooms}
            </div>
            <div className="flex items-center gap-1.5 text-on-surface-variant text-xs font-medium">
              <span className="material-symbols-outlined text-lg text-primary">bathtub</span>{" "}
              {property.bathrooms}
            </div>
            <div className="flex items-center gap-1.5 text-on-surface-variant text-xs font-medium">
              <span className="material-symbols-outlined text-lg text-primary">square_foot</span>{" "}
              {property.area}m²
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
