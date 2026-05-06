import PropertyCardLarge from "@/components/ui/PropertyCardLarge";
import { featuredProperties } from "@/data/mockProperties";

export default function FeaturedCollections() {
  return (
    <section className="mb-20">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-3xl font-light text-on-surface">
            Featured Collections
          </h2>
          <p className="text-on-surface-variant mt-2 text-sm">
            Curated properties for the discerning eye.
          </p>
        </div>
        <a
          className="hidden sm:flex items-center gap-2 text-sm font-medium text-primary hover:underline transition-all"
          href="#"
        >
          View all{" "}
          <span className="material-symbols-outlined text-lg">
            arrow_forward
          </span>
        </a>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {featuredProperties.map((property) => (
          <PropertyCardLarge key={property.id} property={property} />
        ))}
      </div>
    </section>
  );
}
