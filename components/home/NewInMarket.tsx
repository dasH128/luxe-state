import PropertyCardSmall from "@/components/ui/PropertyCardSmall";
import PaginationControls from "@/components/ui/PaginationControls";
import { PaginatedProperties } from "@/lib/properties";

interface NewInMarketProps {
  paginatedData: PaginatedProperties;
}

export default function NewInMarket({ paginatedData }: NewInMarketProps) {
  const { properties, pagination } = paginatedData;

  return (
    <section>
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-3xl font-light text-on-surface">New in Market</h2>
          <p className="text-on-surface-variant mt-2 text-sm">
            Fresh opportunities added this week.{" "}
            <span className="text-primary font-medium">
              {pagination.totalCount} properties
            </span>
          </p>
        </div>
        <div className="hidden md:flex bg-surface-container p-1 rounded-full">
          <button className="px-6 py-2 rounded-full text-sm font-semibold bg-primary text-on-primary">
            All
          </button>
          <button className="px-6 py-2 rounded-full text-sm font-medium text-on-surface-variant hover:text-on-surface">
            Buy
          </button>
          <button className="px-6 py-2 rounded-full text-sm font-medium text-on-surface-variant hover:text-on-surface">
            Rent
          </button>
        </div>
      </div>

      {properties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {properties.map((property) => (
            <PropertyCardSmall key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <p className="text-center text-on-surface-variant py-20">
          No properties found.
        </p>
      )}

      {/* Server-rendered pagination — navigates via URL ?page=N */}
      <PaginationControls pagination={pagination} />
    </section>
  );
}
