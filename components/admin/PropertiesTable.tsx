import type { PropertyRow } from "@/lib/properties";

const PAGE_SIZE = 10;

interface PropertiesTableProps {
  properties: PropertyRow[];
  currentPage: number;
  lang: string;
}

function formatPrice(price: number, format: string): string {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
  return format === "per_month" ? `${formatted}/mo` : formatted;
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

export default function PropertiesTable({
  properties,
  currentPage,
  lang,
}: PropertiesTableProps) {
  const total = properties.length;
  const forSale = properties.filter((p) => p.status === "FOR SALE").length;
  const forRent = properties.filter((p) => p.status === "FOR RENT").length;

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const paged = properties.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const from = total === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const to = Math.min(safePage * PAGE_SIZE, total);

  return (
    <div className="space-y-8">
      {/* ── Stats cards ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-on-surface-variant">Total Listings</p>
            <p className="text-2xl font-bold text-on-surface mt-1">{total}</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-primary-container flex items-center justify-center text-primary">
            <span className="material-icons">apartment</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-on-surface-variant">For Sale</p>
            <p className="text-2xl font-bold text-on-surface mt-1">{forSale}</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-primary-container flex items-center justify-center text-primary">
            <span className="material-icons">check_circle</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-on-surface-variant">For Rent</p>
            <p className="text-2xl font-bold text-on-surface mt-1">{forRent}</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container">
            <span className="material-icons">key</span>
          </div>
        </div>
      </div>

      {/* ── Property list container ──────────────────────────────────── */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant overflow-hidden">
        {/* Table header */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-surface-container-low border-b border-outline-variant text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
          <div className="col-span-6">Property Details</div>
          <div className="col-span-2">Price</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {/* Property rows */}
        {paged.map((property, index) => {
          const thumb = property.property_images?.[0];
          const isLast = index === paged.length - 1;

          return (
            <div
              key={property.id}
              className={`group grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 hover:bg-surface-container-low transition-colors items-center ${
                !isLast ? "border-b border-outline-variant" : ""
              }`}
            >
              {/* Property details */}
              <div className="col-span-12 md:col-span-6 flex gap-4 items-center">
                <div className="relative h-20 w-28 shrink-0 rounded-lg overflow-hidden bg-surface-container">
                  {thumb?.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt={thumb.image_alt || property.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      src={thumb.image_url}
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-on-surface-variant text-2xl">
                        apartment
                      </span>
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-on-surface group-hover:text-primary transition-colors">
                    {property.title}
                  </h3>
                  <p className="text-sm text-on-surface-variant">{property.address}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-on-surface-variant">
                    <span className="flex items-center gap-1">
                      <span className="material-icons text-[14px]">bed</span>
                      {property.bedrooms} Beds
                    </span>
                    <span className="w-1 h-1 rounded-full bg-outline-variant" />
                    <span className="flex items-center gap-1">
                      <span className="material-icons text-[14px]">bathtub</span>
                      {property.bathrooms} Baths
                    </span>
                    <span className="w-1 h-1 rounded-full bg-outline-variant" />
                    <span>{property.area_sqm} m²</span>
                  </div>
                </div>
              </div>

              {/* Price */}
              <div className="col-span-6 md:col-span-2">
                <div className="text-base font-semibold text-on-surface">
                  {formatPrice(property.price, property.price_format)}
                </div>
                <div className="text-xs text-on-surface-variant">
                  Listed: {formatDate(property.created_at)}
                </div>
              </div>

              {/* Status */}
              <div className="col-span-6 md:col-span-2">
                {property.status === "FOR SALE" ? (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-container text-on-primary-container">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mr-1.5" />
                    For Sale
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-secondary-container text-on-secondary-container">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary mr-1.5" />
                    For Rent
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="col-span-12 md:col-span-2 flex items-center justify-end gap-2">
                <button
                  className="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary-container transition-all"
                  title="Edit Property"
                >
                  <span className="material-icons text-xl">edit</span>
                </button>
                <button
                  className="p-2 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container transition-all"
                  title="Delete Property"
                >
                  <span className="material-icons text-xl">delete_outline</span>
                </button>
              </div>
            </div>
          );
        })}

        {paged.length === 0 && (
          <div className="text-center py-16 text-on-surface-variant text-sm">
            No properties found.
          </div>
        )}

        {/* ── Pagination footer ─────────────────────────────────────── */}
        <div className="px-6 py-4 border-t border-outline-variant flex items-center justify-between bg-surface-container-low">
          <div className="text-sm text-on-surface-variant">
            Showing{" "}
            <span className="font-medium text-on-surface">{from}</span> to{" "}
            <span className="font-medium text-on-surface">{to}</span> of{" "}
            <span className="font-medium text-on-surface">{total}</span> results
          </div>
          <div className="flex gap-2">
            <a
              href={
                safePage > 1
                  ? `/${lang}/admin?tab=properties&page=${safePage - 1}`
                  : undefined
              }
              aria-disabled={safePage <= 1}
              className={`px-3 py-1 text-sm border border-outline-variant rounded-md transition-colors ${
                safePage <= 1
                  ? "opacity-40 pointer-events-none text-on-surface-variant"
                  : "text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              Previous
            </a>
            <a
              href={
                safePage < totalPages
                  ? `/${lang}/admin?tab=properties&page=${safePage + 1}`
                  : undefined
              }
              aria-disabled={safePage >= totalPages}
              className={`px-3 py-1 text-sm border border-outline-variant rounded-md transition-colors ${
                safePage >= totalPages
                  ? "opacity-40 pointer-events-none text-on-surface-variant"
                  : "text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              Next
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
