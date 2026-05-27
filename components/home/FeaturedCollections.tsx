import PropertyCardLarge from "@/components/ui/PropertyCardLarge";
import { fetchFeaturedProperties } from "@/lib/properties";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface FeaturedCollectionsProps {
  tFeatured: Dictionary["featured"];
  tCard: Dictionary["propertyCard"];
}

/**
 * Server Component — fetches featured properties directly from Supabase.
 */
export default async function FeaturedCollections({
  tFeatured,
  tCard,
}: FeaturedCollectionsProps) {
  const properties = await fetchFeaturedProperties();

  return (
    <section className="mb-20">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-3xl font-light text-on-surface">{tFeatured.title}</h2>
          <p className="text-on-surface-variant mt-2 text-sm">{tFeatured.subtitle}</p>
        </div>
        <a
          className="hidden sm:flex items-center gap-2 text-sm font-medium text-primary hover:underline transition-all"
          href="#"
        >
          {tFeatured.viewAll}{" "}
          <span className="material-symbols-outlined text-lg">arrow_forward</span>
        </a>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {properties.map((property) => (
          <PropertyCardLarge key={property.id} property={property} t={tCard} />
        ))}
      </div>
    </section>
  );
}
