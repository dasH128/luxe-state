import PropertyCardSmall from "@/components/ui/PropertyCardSmall";
import { newInMarketProperties } from "@/data/mockProperties";

export default function NewInMarket() {
  return (
    <section>
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-3xl font-light text-on-surface">New in Market</h2>
          <p className="text-on-surface-variant mt-2 text-sm">
            Fresh opportunities added this week.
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {newInMarketProperties.map((property) => (
          <PropertyCardSmall key={property.id} property={property} />
        ))}
      </div>
      <div className="mt-16 text-center">
        <button className="px-10 py-3.5 bg-surface-container-high border border-outline/10 hover:bg-primary hover:text-on-primary text-on-surface font-semibold rounded-full transition-all">
          Load more properties
        </button>
      </div>
    </section>
  );
}
