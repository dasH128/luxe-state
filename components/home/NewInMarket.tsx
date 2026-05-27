import PropertyCardSmall from "@/components/ui/PropertyCardSmall";
import PaginationControls from "@/components/ui/PaginationControls";
import { PaginatedProperties } from "@/lib/properties";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface NewInMarketProps {
  paginatedData: PaginatedProperties;
  tMarket: Dictionary["newInMarket"];
  tCard: Dictionary["propertyCard"];
  tPagination: Dictionary["pagination"];
}

export default function NewInMarket({
  paginatedData,
  tMarket,
  tCard,
  tPagination,
}: NewInMarketProps) {
  const { properties, pagination } = paginatedData;

  const propertiesCountLabel = tMarket.propertiesCount.replace(
    "{count}",
    String(pagination.totalCount)
  );

  return (
    <section>
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-3xl font-light text-on-surface">{tMarket.title}</h2>
          <p className="text-on-surface-variant mt-2 text-sm">
            {tMarket.subtitle}{" "}
            <span className="text-primary font-medium">{propertiesCountLabel}</span>
          </p>
        </div>
        <div className="hidden md:flex bg-surface-container p-1 rounded-full">
          <button className="px-6 py-2 rounded-full text-sm font-semibold bg-primary text-on-primary">
            {tMarket.all}
          </button>
          <button className="px-6 py-2 rounded-full text-sm font-medium text-on-surface-variant hover:text-on-surface">
            {tMarket.buy}
          </button>
          <button className="px-6 py-2 rounded-full text-sm font-medium text-on-surface-variant hover:text-on-surface">
            {tMarket.rent}
          </button>
        </div>
      </div>

      {properties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {properties.map((property) => (
            <PropertyCardSmall key={property.id} property={property} t={tCard} />
          ))}
        </div>
      ) : (
        <p className="text-center text-on-surface-variant py-20">{tMarket.noProperties}</p>
      )}

      <PaginationControls pagination={pagination} t={tPagination} />
    </section>
  );
}
